'use server';

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { prisma } from '../db';
import { requireRole } from '../auth';

function subscriptionActive(profile: { subscriptionStatus: string; trialEndsAt: Date | null; subscriptionEndsAt: Date | null }) {
  const now = new Date();
  if (profile.subscriptionStatus === 'ACTIVE' && profile.subscriptionEndsAt && profile.subscriptionEndsAt > now) return true;
  if (profile.subscriptionStatus === 'TRIAL' && profile.trialEndsAt && profile.trialEndsAt > now) return true;
  return false;
}

export async function selectCaseAction(formData: FormData) {
  const user = await requireRole('STUDENT');
  const caseId = String(formData.get('caseId') ?? '');

  const profile = user.studentProfile;
  if (!profile) redirect('/student?error=' + encodeURIComponent('Your student profile is incomplete.'));
  if (!subscriptionActive(profile)) {
    redirect(
      `/student/cases/${caseId}?error=` +
        encodeURIComponent('Your free trial or subscription has expired (LF-21.3). Renew to select cases.')
    );
  }

  const target = await prisma.patientCase.findUnique({
    where: { id: caseId },
    include: { assignment: true, section: true }
  });
  if (!target) redirect('/student/cases?error=' + encodeURIComponent('That case no longer exists.'));
  if (target.status !== 'OPEN' || target.assignment) {
    redirect(
      `/student/cases/${caseId}?error=` +
        encodeURIComponent('This case has already been assigned to another student (LF-12.4).')
    );
  }

  const activeCount = await prisma.caseAssignment.count({
    where: { studentId: user.id, status: { in: ['ACTIVE', 'PENDING'] } }
  });
  if (activeCount >= 4) {
    redirect(
      `/student/cases/${caseId}?error=` + encodeURIComponent('You already hold four active cases. Complete one before selecting another.')
    );
  }

  await prisma.$transaction(async (tx) => {
    await tx.caseAssignment.create({
      data: { caseId, studentId: user.id, status: 'ACTIVE' }
    });
    await tx.patientCase.update({ where: { id: caseId }, data: { status: 'ASSIGNED' } });
    await tx.notification.create({
      data: {
        userId: user.id,
        title: 'Case assigned',
        titleAr: 'حالة اتسندت لك',
        body: `${target.title} in ${target.section.name} is now your case. Build a treatment plan before the first session.`,
        bodyAr: `${target.titleAr ?? target.title} في ${target.section.nameAr ?? target.section.name} بقت حالتك. اعمل خطة علاج قبل أول جلسة.`,
        type: 'CASE',
        link: `/student/cases/${caseId}`
      }
    });
    await tx.notification.create({
      data: {
        userId: target.patientId,
        title: 'A dental student took your case',
        titleAr: 'طالب أسنان خد حالتك',
        body: `Your case "${target.title}" has been assigned to a dental student in ${target.section.name}.`,
        bodyAr: `حالتك "${target.titleAr ?? target.title}" بقت مع طالب أسنان في ${target.section.nameAr ?? target.section.name}.`,
        type: 'CASE',
        link: '/patient/progress'
      }
    });
    await tx.auditLog.create({
      data: { actorId: user.id, action: 'SELECT_CASE', entity: 'PatientCase', entityId: caseId }
    });
  });

  revalidatePath('/student/cases');
  revalidatePath('/student/assignments');
  redirect('/student/assignments?ok=' + encodeURIComponent('The case is yours. A confirmation notification was sent.'));
}

export async function createPlanAction(formData: FormData) {
  const user = await requireRole('STUDENT');
  const caseId = String(formData.get('caseId') ?? '');
  const expectedSessions = Math.max(1, Math.min(20, Number(formData.get('expectedSessions') ?? 4)));
  const summary = String(formData.get('summary') ?? '').trim();

  const assignment = await prisma.caseAssignment.findUnique({ where: { caseId }, include: { case: true } });
  if (!assignment || assignment.studentId !== user.id) {
    redirect('/student/assignments?error=' + encodeURIComponent('You are not assigned to that case.'));
  }
  if (!summary) {
    redirect(`/student/sessions?case=${caseId}&error=` + encodeURIComponent('Describe the treatment plan before saving it.'));
  }

  await prisma.treatmentPlan.create({
    data: { caseId, studentId: user.id, summary, expectedSessions, status: 'ACTIVE' }
  });
  await prisma.patientCase.update({ where: { id: caseId }, data: { status: 'IN_TREATMENT' } });
  await prisma.notification.create({
    data: {
      userId: assignment.case.patientId,
      title: 'Treatment plan ready',
      titleAr: 'خطة العلاج جاهزة',
      body: `Your treatment plan for "${assignment.case.title}" has ${expectedSessions} planned sessions.`,
      bodyAr: `خطة علاجك لحالة "${assignment.case.titleAr ?? assignment.case.title}" فيها ${expectedSessions} جلسة.`,
      type: 'TREATMENT',
      link: '/patient/progress'
    }
  });
  await prisma.auditLog.create({
    data: { actorId: user.id, action: 'CREATE_TREATMENT_PLAN', entity: 'TreatmentPlan', entityId: caseId }
  });

  revalidatePath('/student/sessions');
  redirect(`/student/sessions?case=${caseId}&ok=` + encodeURIComponent('Treatment plan created.'));
}

export async function logSessionAction(formData: FormData) {
  const user = await requireRole('STUDENT');
  const planId = String(formData.get('planId') ?? '');
  const procedure = String(formData.get('procedure') ?? '').trim();
  const notes = String(formData.get('clinicalNotes') ?? '').trim();
  const durationMin = Math.max(10, Math.min(180, Number(formData.get('durationMin') ?? 45)));

  const plan = await prisma.treatmentPlan.findUnique({
    where: { id: planId },
    include: { case: true, sessions: true }
  });
  if (!plan || plan.studentId !== user.id) {
    redirect('/student/sessions?error=' + encodeURIComponent('That treatment plan is not yours.'));
  }
  if (!procedure) {
    redirect(`/student/sessions?case=${plan.caseId}&error=` + encodeURIComponent('Record the procedure performed.'));
  }

  const completed = plan.sessions.filter((s) => s.status === 'COMPLETED').length;
  if (completed >= plan.expectedSessions) {
    redirect(`/student/sessions?case=${plan.caseId}&error=` + encodeURIComponent('All planned sessions are already completed.'));
  }

  const nextNumber = plan.sessions.length + 1;

  await prisma.$transaction(async (tx) => {
    await tx.treatmentSession.create({
      data: {
        planId,
        studentId: user.id,
        sessionNumber: nextNumber,
        status: 'COMPLETED',
        completedAt: new Date(),
        scheduledFor: new Date(),
        procedure,
        clinicalNotes: notes || null,
        durationMin
      }
    });
    const profile = await tx.studentProfile.findUnique({ where: { userId: user.id } });
    if (profile) {
      await tx.studentProfile.update({
        where: { userId: user.id },
        data: { completedSessions: profile.completedSessions + 1 }
      });
    }
    await tx.patientCase.update({ where: { id: plan.caseId }, data: { status: 'IN_TREATMENT' } });
    await tx.notification.create({
      data: {
        userId: plan.case.patientId,
        title: `Session ${nextNumber} completed`,
        titleAr: `الجلسة ${nextNumber} خلصت`,
        body: `${procedure} was recorded for your case "${plan.case.title}". Open your progress to see the updated timeline.`,
        bodyAr: `${procedure} اتسجلت في حالتك "${plan.case.titleAr ?? plan.case.title}". افتح تقدّمك تشوف الجدول المحدّث.`,
        type: 'TREATMENT',
        link: '/patient/progress'
      }
    });
    await tx.auditLog.create({
      data: { actorId: user.id, action: 'COMPLETE_SESSION', entity: 'TreatmentSession', entityId: planId }
    });

    if (completed + 1 >= plan.expectedSessions) {
      await tx.treatmentPlan.update({ where: { id: planId }, data: { status: 'COMPLETED' } });
      await tx.patientCase.update({ where: { id: plan.caseId }, data: { status: 'COMPLETED' } });
      await tx.caseAssignment.updateMany({ where: { caseId: plan.caseId }, data: { status: 'COMPLETED', completedAt: new Date() } });
    }
  });

  revalidatePath('/student/sessions');
  revalidatePath('/student');
  redirect(
    `/student/sessions?case=${plan.caseId}&ok=` +
      encodeURIComponent(`Session ${nextNumber} completed and the patient was notified. Write the clinical report next.`)
  );
}

export async function saveReportAction(formData: FormData) {
  const user = await requireRole('STUDENT');
  const sessionId = String(formData.get('sessionId') ?? '');
  const intent = String(formData.get('intent') ?? 'DRAFT');

  const session = await prisma.treatmentSession.findUnique({
    where: { id: sessionId },
    include: { plan: { include: { case: true } }, report: true }
  });
  if (!session || session.studentId !== user.id) {
    redirect('/student/reports?error=' + encodeURIComponent('You can only report on your own sessions.'));
  }
  if (session.status !== 'COMPLETED') {
    redirect('/student/reports?error=' + encodeURIComponent('A report needs a completed session.'));
  }

  const payload = {
    title: String(formData.get('title') ?? `Clinical report · session ${session.sessionNumber}`).trim(),
    findings: String(formData.get('findings') ?? '').trim(),
    diagnosis: String(formData.get('diagnosis') ?? '').trim() || null,
    treatment: String(formData.get('treatment') ?? '').trim() || null,
    recommendations: String(formData.get('recommendations') ?? '').trim() || null,
    status: intent === 'SUBMIT' ? 'SUBMITTED' : 'DRAFT',
    submittedAt: intent === 'SUBMIT' ? new Date() : null
  };

  if (!payload.findings) {
    redirect('/student/reports?error=' + encodeURIComponent('Clinical findings are required.'));
  }

  await prisma.clinicalReport.upsert({
    where: { sessionId },
    create: { sessionId, studentId: user.id, ...payload },
    update: payload
  });

  await prisma.auditLog.create({
    data: {
      actorId: user.id,
      action: intent === 'SUBMIT' ? 'SUBMIT_CLINICAL_REPORT' : 'SAVE_REPORT_DRAFT',
      entity: 'ClinicalReport',
      entityId: sessionId
    }
  });

  revalidatePath('/student/reports');
  redirect(
    '/student/reports?ok=' +
      encodeURIComponent(intent === 'SUBMIT' ? 'Report submitted.' : 'Draft saved. You can submit it later.')
  );
}

export async function updateStudentProfileAction(formData: FormData) {
  const user = await requireRole('STUDENT');
  await prisma.studentProfile.update({
    where: { userId: user.id },
    data: {
      clinicalExperience: String(formData.get('clinicalExperience') ?? '') || null,
      qualifications: String(formData.get('qualifications') ?? '') || null,
      academicYear: String(formData.get('academicYear') ?? '') || undefined
    }
  });
  revalidatePath('/student/performance');
  redirect('/student/performance?ok=' + encodeURIComponent('Your profile is updated.'));
}
