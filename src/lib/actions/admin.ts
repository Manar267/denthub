'use server';

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { prisma } from '../db';
import { requireRole } from '../auth';

const COMMISSION_RATE = 0.15;

export async function createSectionAction(formData: FormData) {
  const admin = await requireRole('ADMIN');
  const name = String(formData.get('name') ?? '').trim();
  const code = String(formData.get('code') ?? '').trim().toUpperCase();
  const description = String(formData.get('description') ?? '').trim();
  const capacity = Math.max(1, Number(formData.get('capacity') ?? 10));

  if (!name || !code) redirect('/admin/sections?error=' + encodeURIComponent('Section name and code are required.'));
  const exists = await prisma.section.findUnique({ where: { code } });
  if (exists) redirect('/admin/sections?error=' + encodeURIComponent('A section with that code already exists.'));

  await prisma.section.create({ data: { name, code, description: description || null, capacity } });
  await prisma.auditLog.create({
    data: { actorId: admin.id, action: 'CREATE_SECTION', entity: 'Section', entityId: code }
  });
  revalidatePath('/admin/sections');
  redirect('/admin/sections?ok=' + encodeURIComponent('Section created.'));
}

export async function toggleSectionAction(formData: FormData) {
  const admin = await requireRole('ADMIN');
  const id = String(formData.get('sectionId') ?? '');
  const section = await prisma.section.findUnique({ where: { id } });
  if (!section) redirect('/admin/sections?error=' + encodeURIComponent('Section not found.'));
  await prisma.section.update({ where: { id }, data: { isActive: !section.isActive } });
  await prisma.auditLog.create({
    data: { actorId: admin.id, action: section.isActive ? 'CANCEL_SECTION' : 'REOPEN_SECTION', entity: 'Section', entityId: id }
  });
  revalidatePath('/admin/sections');
  redirect('/admin/sections?ok=' + encodeURIComponent(section.isActive ? 'Section closed to new bookings.' : 'Section reopened.'));
}

export async function createSlotAction(formData: FormData) {
  const admin = await requireRole('ADMIN');
  const sectionId = String(formData.get('sectionId') ?? '');
  const date = String(formData.get('date') ?? '');
  const time = String(formData.get('time') ?? '');
  const durationMin = Math.max(15, Number(formData.get('durationMin') ?? 30));
  const capacity = Math.max(1, Number(formData.get('capacity') ?? 1));
  const room = String(formData.get('room') ?? '').trim();

  if (!sectionId || !date || !time) {
    redirect('/admin/slots?error=' + encodeURIComponent('Section, date and time are required.'));
  }

  const startsAt = new Date(`${date}T${time}:00`);
  if (Number.isNaN(startsAt.getTime())) {
    redirect('/admin/slots?error=' + encodeURIComponent('That date and time could not be read.'));
  }

  const clash = await prisma.slot.findFirst({ where: { sectionId, startsAt } });
  if (clash) redirect('/admin/slots?error=' + encodeURIComponent('A slot already exists at that time in this section.'));

  await prisma.slot.create({
    data: { sectionId, startsAt, durationMin, capacity, room: room || null, status: 'OPEN' }
  });
  await prisma.auditLog.create({
    data: { actorId: admin.id, action: 'CREATE_SLOT', entity: 'Slot', entityId: sectionId }
  });
  revalidatePath('/admin/slots');
  redirect('/admin/slots?ok=' + encodeURIComponent('Slot created and published to patients.'));
}

export async function cancelSlotAction(formData: FormData) {
  const admin = await requireRole('ADMIN');
  const slotId = String(formData.get('slotId') ?? '');
  const slot = await prisma.slot.findUnique({ where: { id: slotId }, include: { appointments: true } });
  if (!slot) redirect('/admin/slots?error=' + encodeURIComponent('Slot not found.'));

  await prisma.$transaction(async (tx) => {
    await tx.slot.update({ where: { id: slotId }, data: { status: 'CANCELLED' } });
    for (const appointment of slot.appointments.filter((a) => a.status === 'BOOKED')) {
      await tx.appointment.update({ where: { id: appointment.id }, data: { status: 'CANCELLED', cancelledAt: new Date() } });
      await tx.notification.create({
        data: {
          userId: appointment.patientId,
          title: 'Appointment cancelled by the clinic',
          titleAr: 'العيادة لغت الميعاد',
          body: 'The clinic cancelled your slot. Please book a new appointment.',
          bodyAr: 'العيادة لغت الميعاد ده. احجز ميعاد جديد من فضلك.',
          type: 'APPOINTMENT',
          link: '/patient/book'
        }
      });
    }
    await tx.auditLog.create({
      data: { actorId: admin.id, action: 'CANCEL_SLOT', entity: 'Slot', entityId: slotId }
    });
  });

  revalidatePath('/admin/slots');
  redirect('/admin/slots?ok=' + encodeURIComponent('Slot cancelled and affected patients were notified.'));
}

export async function verifyPaymentAction(formData: FormData) {
  const admin = await requireRole('ADMIN');
  const paymentId = String(formData.get('paymentId') ?? '');
  const decision = String(formData.get('decision') ?? 'VERIFY');

  const payment = await prisma.payment.findUnique({ where: { id: paymentId } });
  if (!payment) redirect('/admin/payments?error=' + encodeURIComponent('Payment not found.'));

  if (decision === 'REJECT') {
    await prisma.payment.update({
      where: { id: paymentId },
      data: { status: 'REJECTED', verifiedById: admin.id, verifiedAt: new Date() }
    });
    await prisma.notification.create({
      data: {
        userId: payment.patientId,
        title: 'Payment could not be verified',
        titleAr: 'الدفعة مااتأكدتش',
        body: `Reference ${payment.reference} was rejected. Please re-check the transfer and contact the clinic.`,
        bodyAr: `رقم العملية ${payment.reference} اترفض. راجع التحويل وكلّم العيادة.`,
        type: 'PAYMENT',
        link: '/patient'
      }
    });
    revalidatePath('/admin/payments');
    redirect('/admin/payments?ok=' + encodeURIComponent('Payment rejected and the patient was notified.'));
  }

  const commission = Math.round(payment.amount * COMMISSION_RATE * 100) / 100;
  await prisma.payment.update({
    where: { id: paymentId },
    data: { status: 'VERIFIED', commission, verifiedById: admin.id, verifiedAt: new Date() }
  });
  await prisma.notification.create({
    data: {
      userId: payment.patientId,
      title: 'Payment verified',
      titleAr: 'الدفعة اتأكدت',
      body: `Reference ${payment.reference} for ${payment.amount} ${payment.currency} is verified.`,
      bodyAr: `العملية ${payment.reference} بمبلغ ${payment.amount} ${payment.currency} اتأكدت.`,
      type: 'PAYMENT',
      link: '/patient'
    }
  });
  await prisma.auditLog.create({
    data: { actorId: admin.id, action: 'VERIFY_PAYMENT', entity: 'Payment', entityId: paymentId }
  });
  revalidatePath('/admin/payments');
  redirect('/admin/payments?ok=' + encodeURIComponent('Payment verified. Platform commission calculated.'));
}

export async function releasePaymentAction(formData: FormData) {
  const admin = await requireRole('ADMIN');
  const paymentId = String(formData.get('paymentId') ?? '');
  const payment = await prisma.payment.findUnique({ where: { id: paymentId }, include: { plan: true } });
  if (!payment || payment.status !== 'VERIFIED') {
    redirect('/admin/payments?error=' + encodeURIComponent('Only a verified payment can be released.'));
  }
  if (payment.plan && payment.plan.status !== 'COMPLETED') {
    redirect('/admin/payments?error=' + encodeURIComponent('Treatment is not complete yet (LF-22.4).'));
  }
  await prisma.payment.update({ where: { id: paymentId }, data: { status: 'RELEASED' } });
  await prisma.auditLog.create({
    data: { actorId: admin.id, action: 'RELEASE_PAYMENT', entity: 'Payment', entityId: paymentId }
  });
  revalidatePath('/admin/payments');
  redirect('/admin/payments?ok=' + encodeURIComponent('Funds released.'));
}

export async function assignCaseAction(formData: FormData) {
  const admin = await requireRole('ADMIN');
  const caseId = String(formData.get('caseId') ?? '');
  const studentId = String(formData.get('studentId') ?? '');

  const target = await prisma.patientCase.findUnique({ where: { id: caseId }, include: { assignment: true, section: true } });
  if (!target) redirect('/admin/cases?error=' + encodeURIComponent('Case not found.'));
  if (target.assignment) {
    redirect('/admin/cases?error=' + encodeURIComponent('That case already has an assignment.'));
  }
  if (!studentId) redirect('/admin/cases?error=' + encodeURIComponent('Choose a dental student.'));

  await prisma.$transaction(async (tx) => {
    await tx.caseAssignment.create({ data: { caseId, studentId, status: 'ACTIVE' } });
    await tx.patientCase.update({ where: { id: caseId }, data: { status: 'ASSIGNED', reviewedById: admin.id } });
    await tx.notification.create({
      data: {
        userId: studentId,
        title: 'A case was assigned to you',
        titleAr: 'حالة اتسندت لك',
        body: `${target.title} (${target.section.name}) was assigned by the administrator.`,
        bodyAr: `${target.titleAr ?? target.title} (${target.section.nameAr ?? target.section.name}) اتسندت لك من الإدارة.`,
        type: 'CASE',
        link: `/student/cases/${caseId}`
      }
    });
    await tx.notification.create({
      data: {
        userId: target.patientId,
        title: 'Your case is assigned',
        titleAr: 'حالتك اتسندت',
        body: `"${target.title}" is now with a dental student in ${target.section.name}.`,
        bodyAr: `"${target.titleAr ?? target.title}" بقت مع طالب أسنان في ${target.section.nameAr ?? target.section.name}.`,
        type: 'CASE',
        link: '/patient/progress'
      }
    });
    await tx.auditLog.create({
      data: { actorId: admin.id, action: 'ASSIGN_CASE', entity: 'PatientCase', entityId: caseId }
    });
  });

  revalidatePath('/admin/cases');
  redirect('/admin/cases?ok=' + encodeURIComponent('Case assigned and both sides notified.'));
}

export async function closeCaseAction(formData: FormData) {
  const admin = await requireRole('ADMIN');
  const caseId = String(formData.get('caseId') ?? '');
  const note = String(formData.get('reviewNote') ?? '').trim();
  await prisma.patientCase.update({
    where: { id: caseId },
    data: { status: 'CLOSED', reviewedById: admin.id, reviewNote: note || null }
  });
  await prisma.auditLog.create({
    data: { actorId: admin.id, action: 'CLOSE_CASE', entity: 'PatientCase', entityId: caseId }
  });
  revalidatePath('/admin/cases');
  redirect('/admin/cases?ok=' + encodeURIComponent('Case closed.'));
}

export async function verifyPatientAction(formData: FormData) {
  const admin = await requireRole('ADMIN');
  const profileId = String(formData.get('profileId') ?? '');
  const decision = String(formData.get('decision') ?? 'VERIFIED');
  const note = String(formData.get('note') ?? '').trim();

  const profile = await prisma.patientProfile.findUnique({ where: { id: profileId }, include: { user: true } });
  if (!profile) redirect('/admin/users?error=' + encodeURIComponent('Patient not found.'));

  await prisma.patientProfile.update({
    where: { id: profileId },
    data: {
      verificationStatus: decision,
      identityNote: note || null,
      verifiedAt: decision === 'VERIFIED' ? new Date() : null,
      verifiedById: admin.id
    }
  });

  await prisma.notification.create({
    data: {
      userId: profile.userId,
      title: decision === 'VERIFIED' ? 'Identity verified' : decision === 'REJECTED' ? 'Identity rejected' : 'More evidence needed',
      titleAr:
        decision === 'VERIFIED' ? 'الهوية اتوثقت' : decision === 'REJECTED' ? 'الهوية اترفضت' : 'محتاجين بيانات إضافية',
      body:
        decision === 'VERIFIED'
          ? 'Your identity is verified. You can now book appointments and open cases.'
          : decision === 'REJECTED'
            ? `Your identity could not be verified. ${note || 'Please contact the clinic.'}`
            : `Please re-submit your identity evidence. ${note || ''}`.trim(),
      bodyAr:
        decision === 'VERIFIED'
          ? 'هويتك اتوثقت. تقدر تحجز مواعيد وتفتح حالات.'
          : decision === 'REJECTED'
            ? `هويتك مااتوثقتش. ${note || 'كلّم العيادة من فضلك.'}`
            : `ابعت بيانات هويتك تاني. ${note || ''}`.trim(),
      type: 'SYSTEM',
      link: '/patient/profile'
    }
  });

  await prisma.auditLog.create({
    data: { actorId: admin.id, action: `IDENTITY_${decision}`, entity: 'PatientProfile', entityId: profileId }
  });

  revalidatePath('/admin/users');
  redirect('/admin/users?ok=' + encodeURIComponent(`Patient identity marked ${decision.toLowerCase()}.`));
}

export async function broadcastAction(formData: FormData) {
  const admin = await requireRole('ADMIN');
  const title = String(formData.get('title') ?? '').trim();
  const body = String(formData.get('body') ?? '').trim();
  const audience = String(formData.get('audience') ?? 'ALL');

  if (!title || !body) redirect('/admin/notifications?error=' + encodeURIComponent('Title and message are required.'));

  const recipients = await prisma.user.findMany({
    where: audience === 'ALL' ? { role: { in: ['PATIENT', 'STUDENT'] } } : { role: audience },
    select: { id: true }
  });

  await prisma.notification.createMany({
    data: recipients.map((r) => ({
      userId: r.id,
      title,
      titleAr: title,
      body,
      bodyAr: body,
      type: 'SYSTEM',
      link: audience === 'STUDENT' ? '/student' : audience === 'PATIENT' ? '/patient' : null
    }))
  });

  await prisma.auditLog.create({
    data: { actorId: admin.id, action: 'BROADCAST_NOTIFICATION', entity: 'Notification', entityId: audience }
  });

  revalidatePath('/admin/notifications');
  redirect('/admin/notifications?ok=' + encodeURIComponent(`Message sent to ${recipients.length} users.`));
}

export async function toggleUserActiveAction(formData: FormData) {
  const admin = await requireRole('ADMIN');
  const userId = String(formData.get('userId') ?? '');
  if (userId === admin.id) redirect('/admin/users?error=' + encodeURIComponent('You cannot deactivate your own account.'));
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) redirect('/admin/users?error=' + encodeURIComponent('User not found.'));
  await prisma.user.update({ where: { id: userId }, data: { isActive: !user.isActive } });
  await prisma.auditLog.create({
    data: { actorId: admin.id, action: user.isActive ? 'DEACTIVATE_USER' : 'ACTIVATE_USER', entity: 'User', entityId: userId }
  });
  revalidatePath('/admin/users');
  redirect('/admin/users?ok=' + encodeURIComponent(user.isActive ? 'Account deactivated.' : 'Account reactivated.'));
}
