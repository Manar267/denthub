'use server';

import { redirect } from 'next/navigation';
import { prisma } from '../db';
import { hashPassword, verifyPassword } from '../password';
import { endSession, homeFor, startSession } from '../auth';

export async function registerAction(formData: FormData) {
  const role = String(formData.get('role') ?? 'PATIENT').toUpperCase() === 'STUDENT' ? 'STUDENT' : 'PATIENT';
  const fullName = String(formData.get('fullName') ?? '').trim();
  const email = String(formData.get('email') ?? '').trim().toLowerCase();
  const password = String(formData.get('password') ?? '');
  const confirm = String(formData.get('confirm') ?? '');
  const phone = String(formData.get('phone') ?? '').trim();
  const nationalId = String(formData.get('nationalId') ?? '').trim();
  const universityId = String(formData.get('universityId') ?? '').trim();
  const academicYear = String(formData.get('academicYear') ?? '').trim();
  const sectionId = String(formData.get('sectionId') ?? '').trim();
  const dateOfBirth = String(formData.get('dateOfBirth') ?? '').trim();

  const back = (msg: string) =>
    `/register?role=${role}&error=${encodeURIComponent(msg)}&fullName=${encodeURIComponent(fullName)}&email=${encodeURIComponent(email)}`;

  if (!fullName || !email || !password) redirect(back('Full name, email and password are required.'));
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) redirect(back('Enter a valid email address.'));
  if (password.length < 8) redirect(back('Password must be at least 8 characters.'));
  if (password !== confirm) redirect(back('The two passwords do not match.'));
  if (role === 'STUDENT' && (!universityId || !sectionId)) redirect(back('University ID and section are required for students.'));

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) redirect(back('An account with this email already exists.'));

  if (role === 'STUDENT') {
    const duplicateId = await prisma.studentProfile.findUnique({ where: { universityId } });
    if (duplicateId) redirect(back('This university ID is already registered.'));
  }

  const user = await prisma.user.create({
    data: {
      role,
      fullName,
      email,
      phone: phone || null,
      passwordHash: hashPassword(password),
      ...(role === 'PATIENT'
        ? {
            patientProfile: {
              create: {
                nationalId: nationalId || null,
                dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : null,
                verificationStatus: 'PENDING',
                identityDocType: nationalId ? 'National ID' : null,
                identityDocNumber: nationalId || null
              }
            }
          }
        : {
            studentProfile: {
              create: {
                universityId,
                academicYear: academicYear || 'Year 4',
                sectionId,
                subscriptionStatus: 'TRIAL',
                trialEndsAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
              }
            }
          })
    }
  });

  await prisma.notification.create({
    data: {
      userId: user.id,
      title: 'Welcome to DentHub',
      titleAr: 'أهلاً بيك في DentHub',
      body:
        role === 'PATIENT'
          ? 'Your account is created. An administrator will review your identity information before your first booking.'
          : 'Your account is created and your one-month free trial is active. You can start browsing cases.',
      bodyAr:
        role === 'PATIENT'
          ? 'حسابك اتعمل. الإدارة هتراجع بيانات هويتك قبل أول حجز.'
          : 'حسابك اتعمل وتجربتك المجانية لمدة شهر شغّالة. تقدر تبدأ تشوف الحالات.',
      type: 'SYSTEM',
      link: role === 'PATIENT' ? '/patient' : '/student'
    }
  });

  await prisma.auditLog.create({
    data: { actorId: user.id, action: 'REGISTER_ACCOUNT', entity: 'User', entityId: user.id }
  });

  await startSession(user.id, user.role);
  redirect(homeFor(user.role));
}

export async function loginAction(formData: FormData) {
  const email = String(formData.get('email') ?? '').trim().toLowerCase();
  const password = String(formData.get('password') ?? '');
  const next = String(formData.get('next') ?? '');

  if (!email || !password) redirect(`/login?error=${encodeURIComponent('Enter your email and password.')}`);

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !verifyPassword(password, user.passwordHash)) {
    redirect(`/login?error=${encodeURIComponent('Email or password is incorrect.')}`);
  }
  if (!user.isActive) {
    redirect(`/login?error=${encodeURIComponent('This account has been deactivated. Contact the administrator.')}`);
  }

  await prisma.auditLog.create({
    data: { actorId: user.id, action: 'LOGIN', entity: 'User', entityId: user.id }
  });

  await startSession(user.id, user.role);
  redirect(next && next.startsWith('/') ? next : homeFor(user.role));
}

export async function logoutAction() {
  endSession();
  redirect('/login');
}
