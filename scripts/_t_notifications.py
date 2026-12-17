import pathlib

def patch(path, pairs):
    p = pathlib.Path(path)
    t = p.read_text()
    missing = []
    for old, new in pairs:
        if old in t:
            t = t.replace(old, new, 1)
        else:
            missing.append(old.strip().splitlines()[0][:70])
    p.write_text(t)
    print(path, 'missing:', missing)


# ---------------------------------------------------------------- patient.ts
patch('src/lib/actions/patient.ts', [
(
"""        title: 'Appointment confirmed',
        body: `${slot.section.name} · ${slot.startsAt.toISOString().slice(0, 10)}. Bring your university ID to the clinic.`,""",
"""        title: 'Appointment confirmed',
        titleAr: 'الميعاد اتأكد',
        body: `${slot.section.name} · ${slot.startsAt.toISOString().slice(0, 10)}. Bring your university ID to the clinic.`,
        bodyAr: `${slot.section.nameAr ?? slot.section.name} · ${slot.startsAt.toISOString().slice(0, 10)}. متنساش تجيب كارنيه الجامعة معاك.`,"""
),
(
"""        title: 'Appointment cancelled',
        body: `Your booking in ${appointment.slot.section.name} has been cancelled and the slot released.`,""",
"""        title: 'Appointment cancelled',
        titleAr: 'الميعاد اتلغى',
        body: `Your booking in ${appointment.slot.section.name} has been cancelled and the slot released.`,
        bodyAr: `حجزك في ${appointment.slot.section.nameAr ?? appointment.slot.section.name} اتلغى والميعاد رجع متاح.`,"""
),
(
"""        title: 'New patient review',
        body: `A patient rated your session ${rating}/5. Your average rating has been recalculated.`,""",
"""        title: 'New patient review',
        titleAr: 'تقييم جديد من مريض',
        body: `A patient rated your session ${rating}/5. Your average rating has been recalculated.`,
        bodyAr: `مريض قيّم جلستك ${rating}/5. متوسط تقييمك اتحدّث.`,"""
),
])

# ---------------------------------------------------------------- student.ts
patch('src/lib/actions/student.ts', [
(
"""        title: 'Case assigned',
        body: `${target.title} in ${target.section.name} is now your case. Build a treatment plan before the first session.`,""",
"""        title: 'Case assigned',
        titleAr: 'حالة اتسندت لك',
        body: `${target.title} in ${target.section.name} is now your case. Build a treatment plan before the first session.`,
        bodyAr: `${target.titleAr ?? target.title} في ${target.section.nameAr ?? target.section.name} بقت حالتك. اعمل خطة علاج قبل أول جلسة.`,"""
),
(
"""        title: 'A dental student took your case',
        body: `Your case "${target.title}" has been assigned to a dental student in ${target.section.name}.`,""",
"""        title: 'A dental student took your case',
        titleAr: 'طالب أسنان خد حالتك',
        body: `Your case "${target.title}" has been assigned to a dental student in ${target.section.name}.`,
        bodyAr: `حالتك "${target.titleAr ?? target.title}" بقت مع طالب أسنان في ${target.section.nameAr ?? target.section.name}.`,"""
),
(
"""      title: 'Treatment plan ready',
      body: `Your treatment plan for "${assignment.case.title}" has ${expectedSessions} planned sessions.`,""",
"""      title: 'Treatment plan ready',
      titleAr: 'خطة العلاج جاهزة',
      body: `Your treatment plan for "${assignment.case.title}" has ${expectedSessions} planned sessions.`,
      bodyAr: `خطة علاجك لحالة "${assignment.case.titleAr ?? assignment.case.title}" فيها ${expectedSessions} جلسة.`,"""
),
(
"""        title: `Session ${nextNumber} completed`,
        body: `${procedure} was recorded for your case "${plan.case.title}". Open your progress to see the updated timeline.`,""",
"""        title: `Session ${nextNumber} completed`,
        titleAr: `الجلسة ${nextNumber} خلصت`,
        body: `${procedure} was recorded for your case "${plan.case.title}". Open your progress to see the updated timeline.`,
        bodyAr: `${procedure} اتسجلت في حالتك "${plan.case.titleAr ?? plan.case.title}". افتح تقدّمك تشوف الجدول المحدّث.`,"""
),
])

# ---------------------------------------------------------------- auth.ts
patch('src/lib/actions/auth.ts', [
(
"""      title: 'Welcome to DentHub',
      body:
        role === 'PATIENT'
          ? 'Your account is created. An administrator will review your identity information before your first booking.'
          : 'Your account is created and your one-month free trial is active. You can start browsing cases.',""",
"""      title: 'Welcome to DentHub',
      titleAr: 'أهلاً بيك في DentHub',
      body:
        role === 'PATIENT'
          ? 'Your account is created. An administrator will review your identity information before your first booking.'
          : 'Your account is created and your one-month free trial is active. You can start browsing cases.',
      bodyAr:
        role === 'PATIENT'
          ? 'حسابك اتعمل. الإدارة هتراجع بيانات هويتك قبل أول حجز.'
          : 'حسابك اتعمل وتجربتك المجانية لمدة شهر شغّالة. تقدر تبدأ تشوف الحالات.',"""
),
])

# ---------------------------------------------------------------- admin.ts
patch('src/lib/actions/admin.ts', [
(
"""          title: 'Appointment cancelled by the clinic',
          body: 'The clinic cancelled your slot. Please book a new appointment.',""",
"""          title: 'Appointment cancelled by the clinic',
          titleAr: 'العيادة لغت الميعاد',
          body: 'The clinic cancelled your slot. Please book a new appointment.',
          bodyAr: 'العيادة لغت الميعاد ده. احجز ميعاد جديد من فضلك.',"""
),
(
"""        title: 'Payment could not be verified',
        body: `Reference ${payment.reference} was rejected. Please re-check the transfer and contact the clinic.`,""",
"""        title: 'Payment could not be verified',
        titleAr: 'الدفعة مااتأكدتش',
        body: `Reference ${payment.reference} was rejected. Please re-check the transfer and contact the clinic.`,
        bodyAr: `رقم العملية ${payment.reference} اترفض. راجع التحويل وكلّم العيادة.`,"""
),
(
"""      title: 'Payment verified',
      body: `Reference ${payment.reference} for ${payment.amount} ${payment.currency} is verified.`,""",
"""      title: 'Payment verified',
      titleAr: 'الدفعة اتأكدت',
      body: `Reference ${payment.reference} for ${payment.amount} ${payment.currency} is verified.`,
      bodyAr: `العملية ${payment.reference} بمبلغ ${payment.amount} ${payment.currency} اتأكدت.`,"""
),
(
"""        title: 'A case was assigned to you',
        body: `${target.title} (${target.section.name}) was assigned by the administrator.`,""",
"""        title: 'A case was assigned to you',
        titleAr: 'حالة اتسندت لك',
        body: `${target.title} (${target.section.name}) was assigned by the administrator.`,
        bodyAr: `${target.titleAr ?? target.title} (${target.section.nameAr ?? target.section.name}) اتسندت لك من الإدارة.`,"""
),
(
"""        title: 'Your case is assigned',
        body: `"${target.title}" is now with a dental student in ${target.section.name}.`,""",
"""        title: 'Your case is assigned',
        titleAr: 'حالتك اتسندت',
        body: `"${target.title}" is now with a dental student in ${target.section.name}.`,
        bodyAr: `"${target.titleAr ?? target.title}" بقت مع طالب أسنان في ${target.section.nameAr ?? target.section.name}.`,"""
),
(
"""      title: decision === 'VERIFIED' ? 'Identity verified' : decision === 'REJECTED' ? 'Identity rejected' : 'More evidence needed',
      body:
        decision === 'VERIFIED'
          ? 'Your identity is verified. You can now book appointments and open cases.'
          : decision === 'REJECTED'
            ? `Your identity could not be verified. ${note || 'Please contact the clinic.'}`
            : `Please re-submit your identity evidence. ${note || ''}`.trim(),""",
"""      title: decision === 'VERIFIED' ? 'Identity verified' : decision === 'REJECTED' ? 'Identity rejected' : 'More evidence needed',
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
            : `ابعت بيانات هويتك تاني. ${note || ''}`.trim(),"""
),
(
"""    data: recipients.map((r) => ({
      userId: r.id,
      title,
      body,""",
"""    data: recipients.map((r) => ({
      userId: r.id,
      title,
      titleAr: title,
      body,
      bodyAr: body,"""
),
])
