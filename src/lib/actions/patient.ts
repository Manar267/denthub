'use server';

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { prisma } from '../db';
import { requireRole } from '../auth';

export async function bookAppointmentAction(formData: FormData) {
  const user = await requireRole('PATIENT');
  const slotId = String(formData.get('slotId') ?? '');
  const reason = String(formData.get('reason') ?? '').trim();

  const profile = user.patientProfile;
  if (!profile || profile.verificationStatus !== 'VERIFIED') {
    redirect('/patient/book?error=' + encodeURIComponent('Your identity must be verified by the administrator before booking.'));
  }

  const slot = await prisma.slot.findUnique({ where: { id: slotId }, include: { section: true } });
  if (!slot || slot.status !== 'OPEN' || slot.booked >= slot.capacity || slot.startsAt < new Date()) {
    redirect('/patient/book?error=' + encodeURIComponent('That slot is no longer available. Please pick another one.'));
  }

  const clash = await prisma.appointment.findFirst({
    where: { patientId: user.id, status: 'BOOKED', slot: { startsAt: slot.startsAt } }
  });
  if (clash) {
    redirect('/patient/book?error=' + encodeURIComponent('You already have an appointment at that time.'));
  }

  await prisma.$transaction(async (tx) => {
    const appointment = await tx.appointment.create({
      data: { slotId, patientId: user.id, reason: reason || null, status: 'BOOKED' }
    });
    const nextBooked = slot.booked + 1;
    await tx.slot.update({
      where: { id: slotId },
      data: { booked: nextBooked, status: nextBooked >= slot.capacity ? 'FULL' : 'OPEN' }
    });
    await tx.notification.create({
      data: {
        userId: user.id,
        title: 'Appointment confirmed',
        titleAr: 'الميعاد اتأكد',
        body: `${slot.section.name} · ${slot.startsAt.toISOString().slice(0, 10)}. Bring your university ID to the clinic.`,
        bodyAr: `${slot.section.nameAr ?? slot.section.name} · ${slot.startsAt.toISOString().slice(0, 10)}. متنساش تجيب كارنيه الجامعة معاك.`,
        type: 'BOOKING',
        link: '/patient/appointments'
      }
    });
    await tx.auditLog.create({
      data: { actorId: user.id, action: 'BOOK_APPOINTMENT', entity: 'Appointment', entityId: appointment.id }
    });
  });

  revalidatePath('/patient');
  revalidatePath('/patient/appointments');
  redirect('/patient/appointments?ok=' + encodeURIComponent('Your appointment is booked. A confirmation is in your inbox.'));
}

export async function cancelAppointmentAction(formData: FormData) {
  const user = await requireRole('PATIENT');
  const appointmentId = String(formData.get('appointmentId') ?? '');

  const appointment = await prisma.appointment.findUnique({
    where: { id: appointmentId },
    include: { slot: { include: { section: true } } }
  });

  if (!appointment || appointment.patientId !== user.id) {
    redirect('/patient/appointments?error=' + encodeURIComponent('That booking could not be found.'));
  }
  if (appointment.status !== 'BOOKED') {
    redirect('/patient/appointments?error=' + encodeURIComponent('Only an active booking can be cancelled.'));
  }

  const previousCancellations = await prisma.appointment.count({
    where: { patientId: user.id, status: 'CANCELLED' }
  });
  if (previousCancellations >= 2) {
    redirect(
      '/patient/appointments?error=' +
        encodeURIComponent('Cancellation refused: you have already cancelled two bookings (LF-09.4). Contact the section administrator.')
    );
  }
  if (appointment.studentId) {
    redirect(
      '/patient/appointments?error=' +
        encodeURIComponent('Cancellation refused: a dental student is already assigned to this appointment.')
    );
  }

  await prisma.$transaction(async (tx) => {
    await tx.appointment.update({
      where: { id: appointmentId },
      data: { status: 'CANCELLED', cancelledAt: new Date() }
    });
    const slot = await tx.slot.findUnique({ where: { id: appointment.slotId } });
    if (slot) {
      await tx.slot.update({
        where: { id: slot.id },
        data: { booked: Math.max(0, slot.booked - 1), status: 'OPEN' }
      });
    }
    await tx.notification.create({
      data: {
        userId: user.id,
        title: 'Appointment cancelled',
        titleAr: 'الميعاد اتلغى',
        body: `Your booking in ${appointment.slot.section.name} has been cancelled and the slot released.`,
        bodyAr: `حجزك في ${appointment.slot.section.nameAr ?? appointment.slot.section.name} اتلغى والميعاد رجع متاح.`,
        type: 'APPOINTMENT',
        link: '/patient/appointments'
      }
    });
    await tx.auditLog.create({
      data: { actorId: user.id, action: 'CANCEL_APPOINTMENT', entity: 'Appointment', entityId: appointmentId }
    });
  });

  revalidatePath('/patient/appointments');
  redirect('/patient/appointments?ok=' + encodeURIComponent('Your booking is cancelled and the slot was released.'));
}

export async function updateMedicalProfileAction(formData: FormData) {
  const user = await requireRole('PATIENT');
  const data = {
    chronicDiseases: String(formData.get('chronicDiseases') ?? '') || null,
    medications: String(formData.get('medications') ?? '') || null,
    allergies: String(formData.get('allergies') ?? '') || null,
    symptoms: String(formData.get('symptoms') ?? '') || null,
    dentalConcerns: String(formData.get('dentalConcerns') ?? '') || null,
    bloodType: String(formData.get('bloodType') ?? '') || null,
    emergencyContact: String(formData.get('emergencyContact') ?? '') || null,
    address: String(formData.get('address') ?? '') || null
  };

  await prisma.patientProfile.update({ where: { userId: user.id }, data });
  await prisma.auditLog.create({
    data: { actorId: user.id, action: 'UPDATE_MEDICAL_PROFILE', entity: 'PatientProfile', entityId: user.id }
  });

  revalidatePath('/patient/profile');
  redirect('/patient/profile?ok=' + encodeURIComponent('Your medical profile is saved.'));
}

export async function markNotificationReadAction(formData: FormData) {
  const user = await requireRole('PATIENT');
  const id = String(formData.get('notificationId') ?? '');
  await prisma.notification.updateMany({ where: { id, userId: user.id }, data: { isRead: true } });
  revalidatePath('/patient/notifications');
}

export async function markAllReadAction() {
  const user = await requireRole('PATIENT');
  await prisma.notification.updateMany({ where: { userId: user.id, isRead: false }, data: { isRead: true } });
  revalidatePath('/patient/notifications');
}

export async function submitReviewAction(formData: FormData) {
  const user = await requireRole('PATIENT');
  const sessionId = String(formData.get('sessionId') ?? '');
  const rating = Number(formData.get('rating') ?? 0);
  const comment = String(formData.get('comment') ?? '').trim();

  const session = await prisma.treatmentSession.findUnique({
    where: { id: sessionId },
    include: { plan: { include: { case: true } }, student: true, review: true }
  });

  if (!session || session.plan.case.patientId !== user.id) {
    redirect('/patient/progress?error=' + encodeURIComponent('That session does not belong to your case.'));
  }
  if (session.status !== 'COMPLETED') {
    redirect('/patient/progress?error=' + encodeURIComponent('You can review a student only after a completed session.'));
  }
  if (session.review) {
    redirect('/patient/progress?error=' + encodeURIComponent('You have already reviewed this session.'));
  }
  if (!Number.isFinite(rating) || rating < 1 || rating > 5) {
    redirect('/patient/progress?error=' + encodeURIComponent('Choose a rating between 1 and 5.'));
  }

  await prisma.$transaction(async (tx) => {
    await tx.review.create({
      data: { sessionId, studentId: session.studentId, patientId: user.id, rating, comment: comment || null }
    });
    const profile = await tx.studentProfile.findUnique({ where: { userId: session.studentId } });
    if (profile) {
      await tx.studentProfile.update({
        where: { userId: session.studentId },
        data: { ratingSum: profile.ratingSum + rating, ratingCount: profile.ratingCount + 1 }
      });
    }
    await tx.notification.create({
      data: {
        userId: session.studentId,
        title: 'New patient review',
        titleAr: 'تقييم جديد من مريض',
        body: `A patient rated your session ${rating}/5. Your average rating has been recalculated.`,
        bodyAr: `مريض قيّم جلستك ${rating}/5. متوسط تقييمك اتحدّث.`,
        type: 'REPORT',
        link: '/student/performance'
      }
    });
  });

  revalidatePath('/patient/progress');
  redirect('/patient/progress?ok=' + encodeURIComponent('Thank you. Your review is saved and the student rating is updated.'));
}
