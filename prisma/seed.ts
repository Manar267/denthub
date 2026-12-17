/**
 * DentHub seed data — CSE251 project.
 * Realistic Egyptian names, dental sections and clinical records across all three roles.
 * Run with: npm run db:seed  (or npm run db:reset to rebuild the database first)
 */
import { PrismaClient } from '@prisma/client';
import { hashPassword } from '../src/lib/password';

const prisma = new PrismaClient();

/** Wall-clock time in Africa/Cairo (UTC+2 in the academic year used for the demo). */
function cairo(offsetDays: number, hour: number, minute = 0): Date {
  const base = new Date();
  const y = base.getUTCFullYear();
  const m = base.getUTCMonth();
  const d = base.getUTCDate();
  return new Date(Date.UTC(y, m, d + offsetDays, hour - 2, minute));
}

async function main() {
  console.log('Clearing existing data…');
  await prisma.auditLog.deleteMany();
  await prisma.review.deleteMany();
  await prisma.clinicalReport.deleteMany();
  await prisma.treatmentSession.deleteMany();
  await prisma.treatmentPlan.deleteMany();
  await prisma.caseAssignment.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.patientCase.deleteMany();
  await prisma.appointment.deleteMany();
  await prisma.slot.deleteMany();
  await prisma.patientProfile.deleteMany();
  await prisma.studentProfile.deleteMany();
  await prisma.section.deleteMany();
  await prisma.user.deleteMany();

  const password = hashPassword('denthub123');

  // ---------------------------------------------------------------- sections
  const cons = await prisma.section.create({
    data: {
      name: 'Conservative Dentistry & Endodontics',
      nameAr: 'علاج الأسنان التحفظي وحشو العصب',
      code: 'CONS',
      description: 'Restorations, root canal treatment and preventive dental care.',
      descriptionAr: 'حشو، علاج عصب، ووقاية من التسوس.',
      capacity: 12
    }
  });
  const surg = await prisma.section.create({
    data: {
      name: 'Oral & Maxillofacial Surgery',
      nameAr: 'جراحة الفم والوجه والفكين',
      code: 'SURG',
      description: 'Extractions, impacted teeth and minor oral surgery.',
      descriptionAr: 'خلع، ضروس مدفونة، وجراحات بسيطة للفم.',
      capacity: 8
    }
  });
  const orth = await prisma.section.create({
    data: {
      name: 'Orthodontics & Dentofacial Orthopedics',
      nameAr: 'تقويم الأسنان',
      code: 'ORTH',
      description: 'Alignment, crowding and clear aligner treatment.',
      descriptionAr: 'ترتيب الأسنان، الزحمة، والتقويم الشفاف.',
      capacity: 10
    }
  });
  const perio = await prisma.section.create({
    data: {
      name: 'Periodontics',
      nameAr: 'علاج اللثة',
      code: 'PERIO',
      description: 'Gum health, scaling, and periodontal maintenance.',
      descriptionAr: 'صحة اللثة، تنظيف الجير، ومتابعة اللثة.',
      capacity: 8
    }
  });

  // ------------------------------------------------------------------ admin
  const admin = await prisma.user.create({
    data: {
      role: 'ADMIN',
      fullName: 'Dr. Hala Mostafa El-Kholy',
      email: 'admin@denthub.eg',
      phone: '+20 100 224 7781',
      passwordHash: password
    }
  });

  // --------------------------------------------------------------- patients
  const patientSeed = [
    {
      fullName: 'Nourhan Khaled El-Sayed',
      email: 'nourhan.khaled@gmail.com',
      phone: '+20 122 480 1130',
      nationalId: '30204120102345',
      dob: '2002-04-12',
      gender: 'Female',
      bloodType: 'O+',
      address: '14 El-Horreya Avenue, Alexandria',
      addressAr: '14 شارع الحرية، الإسكندرية',
      chronic: null,
      medications: null,
      allergies: 'Penicillin',
      allergiesAr: 'بنسلين',
      symptoms: 'Sharp pain on cold drinks for three weeks',
      symptomsAr: 'وجع حاد مع المشروبات الباردة من تلات أسابيع',
      concerns: 'Sensitivity in the upper right molars',
      concernsAr: 'حساسية في الضروس العلوية يمين',
      verified: 'VERIFIED'
    },
    {
      fullName: 'Ahmed Mostafa Abdelrahman',
      email: 'ahmed.mostafa@gmail.com',
      phone: '+20 111 903 4422',
      nationalId: '30108250101188',
      dob: '2001-08-25',
      gender: 'Male',
      bloodType: 'A+',
      address: '6 Sidi Gaber Street, Alexandria',
      addressAr: '6 شارع سيدي جابر، الإسكندرية',
      chronic: 'Type 2 diabetes (controlled)',
      chronicAr: 'سكر نوع تاني (متحكم فيه)',
      medications: 'Metformin 500 mg twice daily',
      medicationsAr: 'ميتفورمين 500 مجم مرتين في اليوم',
      allergies: null,
      symptoms: 'Swelling and jaw stiffness on the lower left side',
      symptomsAr: 'تورم وتيبس في الفك من ناحية تحت شمال',
      concerns: 'Wisdom tooth pain',
      concernsAr: 'وجع ضرس العقل',
      verified: 'VERIFIED'
    },
    {
      fullName: 'Salma Hany Ibrahim',
      email: 'salma.hany@gmail.com',
      phone: '+20 128 774 6621',
      nationalId: '30312150202266',
      dob: '2003-12-15',
      gender: 'Female',
      bloodType: 'B+',
      address: '22 El-Geish Road, Alexandria',
      addressAr: '22 طريق الجيش، الإسكندرية',
      chronic: null,
      medications: null,
      allergies: null,
      symptoms: 'Crowded upper front teeth, difficulty cleaning between them',
      symptomsAr: 'زحمة في الأسنان الأمامية العلوية وصعب أنضف بينها',
      concerns: 'Wants straighter front teeth before graduation',
      concernsAr: 'عايزة أسنان أمامية مستقيمة قبل التخرج',
      verified: 'VERIFIED'
    },
    {
      fullName: 'Youssef Tarek Fahmy',
      email: 'youssef.tarek@gmail.com',
      phone: '+20 109 336 5510',
      nationalId: '30006180303311',
      dob: '2000-06-18',
      gender: 'Male',
      bloodType: 'AB+',
      address: '9 Smouha Club Street, Alexandria',
      addressAr: '9 شارع نادي سموحة، الإسكندرية',
      chronic: 'Hypertension',
      chronicAr: 'ضغط عالي',
      medications: 'Amlodipine 5 mg daily',
      medicationsAr: 'أملوديبين 5 مجم يومياً',
      allergies: 'Latex',
      allergiesAr: 'لاتكس',
      symptoms: 'Bleeding gums when brushing, bad breath',
      symptomsAr: 'نزيف في اللثة وقت الفرشة، ورِيحة مش حلوة في النفس',
      concerns: 'Gum bleeding for six months',
      concernsAr: 'نزيف اللثة من ست شهور',
      verified: 'VERIFIED'
    },
    {
      fullName: 'Mariam Ashraf Zaki',
      email: 'mariam.ashraf@gmail.com',
      phone: '+20 106 887 2231',
      nationalId: '30403200404422',
      dob: '2004-03-20',
      gender: 'Female',
      bloodType: 'O-',
      address: '31 El-Nasr Street, Alexandria',
      addressAr: '31 شارع النصر، الإسكندرية',
      chronic: null,
      medications: 'Ibuprofen as needed',
      medicationsAr: 'إيبوبروفين عند اللزوم',
      allergies: null,
      symptoms: 'Severe night pain in the lower right molar',
      symptomsAr: 'وجع شديد بالليل في الضرس السفلي يمين',
      concerns: 'Needs root canal treatment',
      concernsAr: 'محتاجة حشو عصب',
      verified: 'VERIFIED'
    },
    {
      fullName: 'Karim Nabil Hassan',
      email: 'karim.nabil@gmail.com',
      phone: '+20 115 220 9914',
      nationalId: '30209070505599',
      dob: '2002-09-07',
      gender: 'Male',
      bloodType: 'A-',
      address: '3 El-Saraya Street, Alexandria',
      addressAr: '3 شارع السراية، الإسكندرية',
      chronic: null,
      medications: null,
      allergies: null,
      symptoms: 'Broken front tooth after a football match, sensitive to air',
      symptomsAr: 'ضرس أمامي مكسور بعد ماتش كورة، وحساس للهوا',
      concerns: 'Cosmetic repair of the upper central incisor',
      concernsAr: 'إصلاح تجميلي للضرس الأمامي',
      verified: 'VERIFIED'
    },
    {
      fullName: 'Heba Gamal El-Din',
      email: 'heba.gamal@gmail.com',
      phone: '+20 127 664 1188',
      nationalId: '30105030606644',
      dob: '2001-05-03',
      gender: 'Female',
      bloodType: 'B-',
      address: '48 El-Horya Road, Alexandria',
      addressAr: '48 طريق الحرية، الإسكندرية',
      chronic: 'Iron deficiency anaemia',
      chronicAr: 'أنيميا نقص حديد',
      medications: 'Ferrous sulfate 200 mg',
      medicationsAr: 'حديد 200 مجم',
      allergies: null,
      symptoms: 'Missing lower first molar, chewing on one side',
      symptomsAr: 'ضرس سفلي مفقود وبمضغ على ناحية واحدة',
      concerns: 'Wants a fixed replacement option',
      concernsAr: 'عايزة حل ثابت بدل المفقود',
      verified: 'VERIFIED'
    },
    {
      fullName: 'Mahmoud Sherif Kamal',
      email: 'mahmoud.sherif@gmail.com',
      phone: '+20 100 447 3320',
      nationalId: '30011200707711',
      dob: '2000-11-20',
      gender: 'Male',
      bloodType: 'O+',
      address: '17 Abu Qir Street, Alexandria',
      addressAr: '17 شارع أبو قير، الإسكندرية',
      chronic: null,
      medications: null,
      allergies: 'Sulfa drugs',
      allergiesAr: 'أدوية السلفا',
      symptoms: 'Occasional gum bleeding after flossing',
      symptomsAr: 'نزيف بسيط في اللثة بعد الخيط',
      concerns: 'Routine periodontal check',
      concernsAr: 'كشف دوري على اللثة',
      verified: 'VERIFIED'
    },
    {
      fullName: 'Dina Ayman Farouk',
      email: 'dina.ayman@gmail.com',
      phone: '+20 122 118 7745',
      nationalId: '30407150808833',
      dob: '2004-07-15',
      gender: 'Female',
      bloodType: 'A+',
      address: '5 El-Mansheya Street, Alexandria',
      addressAr: '5 شارع المنشية، الإسكندرية',
      chronic: null,
      medications: null,
      allergies: null,
      symptoms: 'Small gaps between the upper front teeth',
      symptomsAr: 'فراغات صغيرة بين الأسنان الأمامية',
      concerns: 'Interested in clear aligners',
      concernsAr: 'مهتمة بالتقويم الشفاف',
      verified: 'PENDING'
    },
    {
      fullName: 'Omar Hisham El-Banna',
      email: 'omar.hisham@gmail.com',
      phone: '+20 111 552 6688',
      nationalId: '30301080909955',
      dob: '2003-01-08',
      gender: 'Male',
      bloodType: 'AB-',
      address: '12 El-Agamy Road, Alexandria',
      addressAr: '12 طريق العجمي، الإسكندرية',
      chronic: 'Asthma',
      chronicAr: 'حساسية صدر',
      medications: 'Salbutamol inhaler',
      medicationsAr: 'بخاخ سالبوتامول',
      allergies: 'Aspirin',
      allergiesAr: 'أسبرين',
      symptoms: 'Recurring pain around the lower wisdom tooth',
      symptomsAr: 'وجع متكرر حول ضرس العقل السفلي',
      concerns: 'Possible extraction',
      concernsAr: 'يمكن يحتاج خلع',
      verified: 'PENDING'
    }
  ];

  const patients: { id: string; name: string }[] = [];
  for (const p of patientSeed) {
    const user = await prisma.user.create({
      data: {
        role: 'PATIENT',
        fullName: p.fullName,
        email: p.email,
        phone: p.phone,
        passwordHash: password,
        patientProfile: {
          create: {
            nationalId: p.nationalId,
            dateOfBirth: new Date(`${p.dob}T00:00:00Z`),
            gender: p.gender,
            bloodType: p.bloodType,
            address: p.address,
            addressAr: p.addressAr,
            chronicDiseases: p.chronic,
            chronicDiseasesAr: p.chronicAr,
            medications: p.medications,
            medicationsAr: p.medicationsAr,
            allergies: p.allergies,
            allergiesAr: p.allergiesAr,
            symptoms: p.symptoms,
            symptomsAr: p.symptomsAr,
            dentalConcerns: p.concerns,
            dentalConcernsAr: p.concernsAr,
            emergencyContact: '+20 100 000 0000',
            verificationStatus: p.verified,
            identityDocType: 'National ID',
            identityDocNumber: p.nationalId,
            verifiedAt: p.verified === 'VERIFIED' ? cairo(-40, 11) : null,
            verifiedById: p.verified === 'VERIFIED' ? admin.id : null
          }
        }
      }
    });
    patients.push({ id: user.id, name: p.fullName });
  }

  // --------------------------------------------------------------- students
  const studentSeed = [
    {
      fullName: 'Yara Hossam El-Sherif',
      email: 'yara.hossam@aiu.edu.eg',
      universityId: '20210045',
      year: 'Year 5',
      sectionId: orth.id,
      experience: 'Two years of clinical assisting in the orthodontics clinic.',
      experienceAr: 'سنتين مساعدة إكلينيكية في عيادة التقويم.',
      qualifications: 'BDS candidate · Alamein International University',
      qualificationsAr: 'طالب بكالوريوس طب أسنان · جامعة العلمين الدولية',
      status: 'TRIAL',
      trialDays: 18
    },
    {
      fullName: 'Mina Wagih Hanna',
      email: 'mina.wagih@aiu.edu.eg',
      universityId: '20210112',
      year: 'Year 5',
      sectionId: perio.id,
      experience: 'Completed 40 supervised scaling and root planing sessions.',
      qualifications: 'BDS candidate · certified in local anaesthesia',
      qualificationsAr: 'طالب بكالوريوس طب أسنان · معتمد في التخدير الموضعي',
      status: 'ACTIVE',
      trialDays: -10
    },
    {
      fullName: 'Fatma Abdelaziz Sultan',
      email: 'fatma.abdelaziz@aiu.edu.eg',
      universityId: '20210233',
      year: 'Year 4',
      sectionId: cons.id,
      experience: 'Endodontic rotation at the university clinic.',
      qualifications: 'BDS candidate · restorative dentistry elective',
      qualificationsAr: 'طالب بكالوريوس طب أسنان · اختياري تحفظي',
      status: 'ACTIVE',
      trialDays: -30
    },
    {
      fullName: 'Ali Ibrahim Mansour',
      email: 'ali.ibrahim@aiu.edu.eg',
      universityId: '20210307',
      year: 'Year 4',
      sectionId: surg.id,
      experience: 'Assisted in 25 surgical extractions.',
      qualifications: 'BDS candidate · oral surgery interest group',
      qualificationsAr: 'طالب بكالوريوس طب أسنان · جروب جراحة الفم',
      status: 'TRIAL',
      trialDays: 9
    },
    {
      fullName: 'Nada Fathy El-Gohary',
      email: 'nada.fathy@aiu.edu.eg',
      universityId: '20210418',
      year: 'Year 5',
      sectionId: orth.id,
      experience: 'Clear aligner casework under supervision.',
      qualifications: 'BDS candidate · digital orthodontics workshop',
      qualificationsAr: 'طالب بكالوريوس طب أسنان · ورشة تقويم رقمي',
      status: 'ACTIVE',
      trialDays: -20
    },
    {
      fullName: 'Ziad Ashraf Kamel',
      email: 'ziad.ashraf@aiu.edu.eg',
      universityId: '20210502',
      year: 'Year 4',
      sectionId: surg.id,
      experience: 'Externship in the oral surgery department.',
      qualifications: 'BDS candidate · basic life support certified',
      qualificationsAr: 'طالب بكالوريوس طب أسنان · معتمد إنعاش أساسي',
      status: 'TRIAL',
      trialDays: 25
    }
  ];

  const students: { id: string; name: string }[] = [];
  for (const s of studentSeed) {
    const user = await prisma.user.create({
      data: {
        role: 'STUDENT',
        fullName: s.fullName,
        email: s.email,
        phone: '+20 12' + s.universityId.slice(-7),
        passwordHash: password,
        studentProfile: {
          create: {
            universityId: s.universityId,
            academicYear: s.year,
            sectionId: s.sectionId,
            clinicalExperience: s.experience,
            clinicalExperienceAr: s.experienceAr,
            qualifications: s.qualifications,
            qualificationsAr: s.qualificationsAr,
            subscriptionStatus: s.status,
            trialEndsAt: cairo(s.trialDays, 12),
            subscriptionEndsAt: s.status === 'ACTIVE' ? cairo(120, 12) : null
          }
        }
      }
    });
    students.push({ id: user.id, name: s.fullName });
  }

  const [yara, mina, fatma, ali, nada, ziad] = students;

  // ------------------------------------------------------------------ slots
  const slotPlan: { sectionId: string; day: number; hour: number; minute: number; room: string; capacity: number }[] = [];
  const rooms: Record<string, string> = {
    [cons.id]: 'Clinic A · chair 2',
    [surg.id]: 'Clinic B · theatre 1',
    [orth.id]: 'Clinic C · chair 4',
    [perio.id]: 'Clinic A · chair 5'
  };
  const roomsAr: Record<string, string> = {
    [cons.id]: 'عيادة أ · كرسي 2',
    [surg.id]: 'عيادة ب · غرفة عمليات 1',
    [orth.id]: 'عيادة ج · كرسي 4',
    [perio.id]: 'عيادة أ · كرسي 5'
  };
  // Two slots per section on each clinic day, over four days inside the next week.
  for (const sectionId of [cons.id, surg.id, orth.id, perio.id]) {
    for (const day of [1, 2, 4, 6]) {
      const hours = day % 2 === 0 ? [10, 13] : [9, 11];
      for (const hour of hours) {
        slotPlan.push({
          sectionId,
          day,
          hour,
          minute: hour === 13 ? 30 : 0,
          room: rooms[sectionId],
          capacity: 1
        });
      }
    }
  }

  const slots: { id: string; sectionId: string; startsAt: Date; booked: number; capacity: number }[] = [];
  for (const s of slotPlan) {
    const slot = await prisma.slot.create({
      data: {
        sectionId: s.sectionId,
        startsAt: cairo(s.day, s.hour, s.minute),
        durationMin: 45,
        capacity: s.capacity,
        room: s.room,
        roomAr: roomsAr[s.sectionId],
        status: 'OPEN'
      }
    });
    slots.push({ id: slot.id, sectionId: slot.sectionId, startsAt: slot.startsAt, booked: 0, capacity: slot.capacity });
  }

  // ----------------------------------------------------------- appointments
  async function book(slotIndex: number, patientId: string, opts: { status?: string; reason?: string; studentId?: string; dayOffset?: number } = {}) {
    const slot = slots[slotIndex];
    const appointment = await prisma.appointment.create({
      data: {
        slotId: slot.id,
        patientId,
        studentId: opts.studentId ?? null,
        status: opts.status ?? 'BOOKED',
        reason: opts.reason ?? null,
        bookedAt: cairo((opts.dayOffset ?? 0) - 3, 10),
        cancelledAt: opts.status === 'CANCELLED' ? cairo(-1, 16) : null
      }
    });
    if ((opts.status ?? 'BOOKED') === 'BOOKED') {
      const next = slot.booked + 1;
      await prisma.slot.update({
        where: { id: slot.id },
        data: { booked: next, status: next >= slot.capacity ? 'FULL' : 'OPEN' }
      });
      slot.booked = next;
    }
    return appointment;
  }

  const reasonsAr: Record<string, string> = {
    'Sensitivity check on the upper right molars': 'كشف حساسية في الضرس العلوي يمين',
    'Wisdom tooth pain and swelling': 'وجع وتورم في ضرس العقل',
    'Orthodontic consultation': 'استشارة تقويم',
    'Discuss a replacement for the missing molar': 'مناقشة تعويض الضرس المفقود',
    'Clear aligner consultation': 'استشارة تقويم شفاف',
    'Lower wisdom tooth pain': 'وجع في ضرس العقل السفلي',
    'Periodontal check-up': 'كشف على اللثة',
    'Chipped incisor repair': 'إصلاح كسر في الضرس الأمامي',
    'Root canal treatment': 'حشو عصب',
    'Gum bleeding assessment': 'تقييم نزيف اللثة',
    'Session 4 · scaling and root planing, lower left quadrant': 'الجلسة 4 · تنظيف وتسوية الجذور، الربع السفلي شمال'
  };
  const apptNourhan = await book(0, patients[0].id, { reason: 'Sensitivity check on the upper right molars' });
  await book(9, patients[1].id, { reason: 'Wisdom tooth pain and swelling' });
  await book(16, patients[2].id, { reason: 'Orthodontic consultation' });
  await book(2, patients[6].id, { reason: 'Discuss a replacement for the missing molar' });
  await book(18, patients[8].id, { reason: 'Clear aligner consultation' });
  await book(11, patients[9].id, { reason: 'Lower wisdom tooth pain' });
  await book(24, patients[7].id, { reason: 'Periodontal check-up' });
  await book(19, patients[5].id, { reason: 'Chipped incisor repair', status: 'CANCELLED' });
  const apptMariam = await book(4, patients[4].id, { reason: 'Root canal treatment', status: 'COMPLETED', studentId: fatma.id });
  await book(26, patients[3].id, { reason: 'Gum bleeding assessment', status: 'COMPLETED', studentId: mina.id });
  await book(25, patients[3].id, { reason: 'Session 4 · scaling and root planing, lower left quadrant' });

  // ------------------------------------------------------------------ cases
  const caseNourhan = await prisma.patientCase.create({
    data: {
      patientId: patients[0].id,
      sectionId: cons.id,
      appointmentId: apptNourhan.id,
      title: 'Deep caries · upper right first molar',
      titleAr: 'تسوس عميق · الضرس الأول العلوي يمين',
      description:
        'Patient reports sharp pain on cold drinks for three weeks. Clinical examination shows a deep occlusal carious lesion on tooth 16 with no signs of pulpal exposure.',
descriptionAr:
        'المريضة بتشتكي من وجع حاد مع المشروبات الباردة من تلات أسابيع. الكشف بيبيّن تسوس عميق في الضرس 16 من غير أي علامة على انفتاح العصب.',
      symptoms: 'Sharp pain on cold drinks, no spontaneous night pain',
      symptomsAr: 'وجع حاد مع المشروبات الباردة، ومفيش وجع تلقائي بالليل',
      urgency: 'HIGH',
      status: 'OPEN',
      imageCount: 2,
      createdAt: cairo(-4, 9)
    }
  });

  await prisma.patientCase.create({
    data: {
      patientId: patients[1].id,
      sectionId: surg.id,
      title: 'Impacted lower third molar',
      titleAr: 'ضرس عقل سفلي مدفون',
      description:
        'Partially erupted tooth 38 with pericoronitis. Patient has controlled type 2 diabetes, so a morning appointment and antibiotic cover are recommended.',
descriptionAr:
        'الضرس 38 طالع جزء منه وفي التهاب حول التاج. المريض عنده سكر نوع تاني متحكم فيه، فالأفضل ميعاد الصبح وتغطية بمضاد حيوي.',
      symptoms: 'Swelling, jaw stiffness, difficulty opening fully',
      symptomsAr: 'تورم وتيبس في الفك وصعوبة في فتح الفم لآخره',
      urgency: 'MEDIUM',
      status: 'OPEN',
      imageCount: 1,
      createdAt: cairo(-6, 11)
    }
  });

  await prisma.patientCase.create({
    data: {
      patientId: patients[5].id,
      sectionId: surg.id,
      title: 'Fractured upper central incisor',
      titleAr: 'كسر في الضرس الأمامي العلوي',
      description:
        'Ellis class II fracture of tooth 11 after a sports injury. No mobility, pulp appears vital. Composite build-up planned after radiographic assessment.',
descriptionAr:
        'كسر من الدرجة التانية في الضرس 11 بعد إصابة في الملعب. مفيش حركة وال عصب سليم. هنعمل بناء بالكومبوزيت بعد الأشعة.',
      symptoms: 'Sensitivity to air, chipped enamel',
      symptomsAr: 'حساسية للهوا وكسر في مينا الضرس',
      urgency: 'HIGH',
      status: 'OPEN',
      imageCount: 3,
      createdAt: cairo(-2, 15)
    }
  });

  const caseSalma = await prisma.patientCase.create({
    data: {
      patientId: patients[2].id,
      sectionId: orth.id,
      title: 'Crowding of the upper anterior teeth',
      titleAr: 'زحمة في الأسنان الأمامية العلوية',
      description:
        'Moderate anterior crowding with 4 mm space deficiency. Fixed appliance treatment planned over six visits with monthly activation.',
descriptionAr:
        'زحمة متوسطة في الأسنان الأمامية بنقص مساحة 4 مم. التقويم الثابت مخطط على ست زيارات بتنشيط شهري.',
      symptoms: 'Difficulty cleaning between crowded teeth',
      symptomsAr: 'صعوبة في تنضيف ما بين الأسنان المزنوقة',
      urgency: 'LOW',
      status: 'ASSIGNED',
      imageCount: 2,
      createdAt: cairo(-14, 10)
    }
  });

  const caseYoussef = await prisma.patientCase.create({
    data: {
      patientId: patients[3].id,
      sectionId: perio.id,
      title: 'Chronic generalised gingivitis',
      titleAr: 'التهاب لثة مزمن منتشر',
      description:
        'Generalised marginal gingival inflammation with bleeding on probing in all sextants. Full-mouth scaling and oral hygiene instruction planned over five sessions.',
descriptionAr:
        'التهاب في اللثة على كل الأسنان مع نزيف عند السبر. الخطة تنظيف كامل للفم وتعليم العناية بالفم على خمس جلسات.',
      symptoms: 'Bleeding on brushing, bad breath',
      symptomsAr: 'نزيف وقت الفرشة ورِيحة مش حلوة في النفس',
      urgency: 'MEDIUM',
      status: 'IN_TREATMENT',
      imageCount: 1,
      createdAt: cairo(-21, 9)
    }
  });

  const caseMariam = await prisma.patientCase.create({
    data: {
      patientId: patients[4].id,
      sectionId: cons.id,
      appointmentId: apptMariam.id,
      title: 'Irreversible pulpitis · root canal treatment',
      titleAr: 'التهاب عصب · حشو عصب',
      description:
        'Lower right first molar with irreversible pulpitis confirmed by cold test. Three-visit root canal treatment completed with a composite coronal restoration.',
descriptionAr:
        'الضرس 46 عنده التهاب عصب مؤكد باختبار البرودة. حشو العصب خلص على تلات زيارات مع حشوة كومبوزيت.',
      symptoms: 'Severe night pain, lingering response to cold',
      symptomsAr: 'وجع شديد بالليل والألم بيفضل بعد البارد',
      urgency: 'HIGH',
      status: 'COMPLETED',
      imageCount: 4,
      createdAt: cairo(-38, 10),
      reviewedById: admin.id
    }
  });

  const caseHeba = await prisma.patientCase.create({
    data: {
      patientId: patients[6].id,
      sectionId: cons.id,
      title: 'Missing lower first molar · bridge assessment',
      titleAr: 'ضرس مفقود · تقييم كوبري',
      description:
        'Tooth 36 extracted two years ago. Patient prefers a fixed option. Three-unit bridge planned, with abutment preparation over three visits.',
descriptionAr:
        'الضرس 36 اتخلع من سنتين. المريضة بتفضّل حل ثابت. كوبري تلات وحدات على تلات زيارات.',
      symptoms: 'Chewing on one side only',
      symptomsAr: 'بيمضغ على ناحية واحدة بس',
      urgency: 'LOW',
      status: 'ASSIGNED',
      imageCount: 1,
      createdAt: cairo(-9, 13)
    }
  });

  const caseDina = await prisma.patientCase.create({
    data: {
      patientId: patients[8].id,
      sectionId: orth.id,
      title: 'Mild anterior spacing · clear aligner consult',
      titleAr: 'فراغات بسيطة · استشارة تقويم شفاف',
      description:
        '2 mm generalised spacing in the upper arch. Clear aligner treatment completed over two visits; retention phase started.',
descriptionAr:
        'فراغات 2 مم في الفك العلوي. التقويم الشفاف خلص على زيارتين وبدأت مرحلة التثبيت.',
      symptoms: 'Gaps between upper front teeth',
      symptomsAr: 'فراغات بين الأسنان الأمامية العلوية',
      urgency: 'LOW',
      status: 'CLOSED',
      imageCount: 2,
      createdAt: cairo(-52, 11),
      reviewedById: admin.id,
      reviewNote: 'Completed and closed after retention review.'
    }
  });

  // ------------------------------------------------------------- assignments
  await prisma.caseAssignment.create({
    data: { caseId: caseSalma.id, studentId: yara.id, status: 'ACTIVE', assignedAt: cairo(-12, 10) }
  });
  await prisma.caseAssignment.create({
    data: { caseId: caseYoussef.id, studentId: mina.id, status: 'ACTIVE', assignedAt: cairo(-19, 11) }
  });
  await prisma.caseAssignment.create({
    data: {
      caseId: caseMariam.id,
      studentId: fatma.id,
      status: 'COMPLETED',
      assignedAt: cairo(-36, 10),
      completedAt: cairo(-8, 12)
    }
  });
  await prisma.caseAssignment.create({
    data: { caseId: caseHeba.id, studentId: fatma.id, status: 'ACTIVE', assignedAt: cairo(-7, 14) }
  });
  await prisma.caseAssignment.create({
    data: {
      caseId: caseDina.id,
      studentId: nada.id,
      status: 'COMPLETED',
      assignedAt: cairo(-50, 11),
      completedAt: cairo(-30, 11)
    }
  });

  // ---------------------------------------------------------------- plans
  const planSalma = await prisma.treatmentPlan.create({
    data: {
      caseId: caseSalma.id,
      studentId: yara.id,
      summary: 'Fixed appliance treatment with monthly activation and oral hygiene review at each visit.',
      expectedSessions: 6,
      status: 'ACTIVE',
      createdAt: cairo(-11, 10)
    }
  });

  const planYoussef = await prisma.treatmentPlan.create({
    data: {
      caseId: caseYoussef.id,
      studentId: mina.id,
      summary: 'Full-mouth scaling and root planing in four quadrants, then a review session.',
      expectedSessions: 5,
      status: 'ACTIVE',
      createdAt: cairo(-18, 11)
    }
  });

  const planMariam = await prisma.treatmentPlan.create({
    data: {
      caseId: caseMariam.id,
      studentId: fatma.id,
      summary: 'Three-visit root canal treatment followed by a composite coronal restoration.',
      expectedSessions: 3,
      status: 'COMPLETED',
      createdAt: cairo(-35, 10)
    }
  });

  const planDina = await prisma.treatmentPlan.create({
    data: {
      caseId: caseDina.id,
      studentId: nada.id,
      summary: 'Clear aligner treatment: fitting, one refinement visit, then retention review.',
      expectedSessions: 2,
      status: 'COMPLETED',
      createdAt: cairo(-48, 11)
    }
  });

  // -------------------------------------------------------------- sessions
  const salmaSessions = [
    { n: 1, day: -10, procedure: 'Upper and lower arch impressions and bracket bonding', status: 'COMPLETED' },
    { n: 2, day: -3, procedure: 'First archwire activation and oral hygiene review', status: 'COMPLETED' }
  ];
  for (const s of salmaSessions) {
    await prisma.treatmentSession.create({
      data: {
        planId: planSalma.id,
        studentId: yara.id,
        sessionNumber: s.n,
        status: 'COMPLETED',
        completedAt: cairo(s.day, 10),
        scheduledFor: cairo(s.day, 10),
        procedure: s.procedure,
        clinicalNotes: 'Tolerance good. Archwire 0.014 NiTi, no mucosal irritation.',
        durationMin: 40
      }
    });
  }
  await prisma.treatmentSession.create({
    data: {
      planId: planSalma.id,
      studentId: yara.id,
      sessionNumber: 3,
      status: 'PLANNED',
      scheduledFor: cairo(4, 10),
      procedure: 'Second activation',
      durationMin: 30
    }
  });

  const yousseffSessions = [
    { n: 1, day: -16, procedure: 'Full-mouth supragingival scaling, upper right quadrant' },
    { n: 2, day: -12, procedure: 'Scaling and root planing, upper left quadrant' },
    { n: 3, day: -5, procedure: 'Scaling and root planing, lower right quadrant' }
  ];
  for (const s of yousseffSessions) {
    await prisma.treatmentSession.create({
      data: {
        planId: planYoussef.id,
        studentId: mina.id,
        sessionNumber: s.n,
        status: 'COMPLETED',
        completedAt: cairo(s.day, 11),
        scheduledFor: cairo(s.day, 11),
        procedure: s.procedure,
        clinicalNotes: 'Bleeding on probing reduced. Oral hygiene instructions reinforced with a soft brush.',
        durationMin: 50
      }
    });
  }
  await prisma.treatmentSession.create({
    data: {
      planId: planYoussef.id,
      studentId: mina.id,
      sessionNumber: 4,
      status: 'PLANNED',
      scheduledFor: cairo(3, 11),
      procedure: 'Scaling and root planing, lower left quadrant',
      durationMin: 50
    }
  });

  const mariamSessions = [
    { n: 1, day: -33, procedure: 'Access cavity, working length determination and biomechanical preparation' },
    { n: 2, day: -26, procedure: 'Obturation of the mesial and distal canals' },
    { n: 3, day: -19, procedure: 'Composite coronal restoration and occlusal adjustment' }
  ];
  const mariamSessionIds: string[] = [];
  for (const s of mariamSessions) {
    const session = await prisma.treatmentSession.create({
      data: {
        planId: planMariam.id,
        studentId: fatma.id,
        sessionNumber: s.n,
        status: 'COMPLETED',
        completedAt: cairo(s.day, 10),
        scheduledFor: cairo(s.day, 10),
        procedure: s.procedure,
        clinicalNotes:
          'Working length confirmed with an apex locator. No post-operative pain reported at the follow-up call. Rubber dam isolation used throughout.',
        durationMin: 75
      }
    });
    mariamSessionIds.push(session.id);
  }

  const dinaSessions = [
    { n: 1, day: -46, procedure: 'Aligner fitting and attachment placement' },
    { n: 2, day: -32, procedure: 'Retention review and final photographs' }
  ];
  const dinaSessionIds: string[] = [];
  for (const s of dinaSessions) {
    const session = await prisma.treatmentSession.create({
      data: {
        planId: planDina.id,
        studentId: nada.id,
        sessionNumber: s.n,
        status: 'COMPLETED',
        completedAt: cairo(s.day, 11),
        scheduledFor: cairo(s.day, 11),
        procedure: s.procedure,
        clinicalNotes: 'Aligner tracking satisfactory, spaces closed. Retention protocol explained.',
        durationMin: 35
      }
    });
    dinaSessionIds.push(session.id);
  }

  // ---------------------------------------------------------------- reports
  await prisma.clinicalReport.create({
    data: {
      sessionId: mariamSessionIds[0],
      studentId: fatma.id,
      title: 'Session 1 · access and canal preparation',
      titleAr: 'جلسة 1 · فتح القناة وتحضيرها',
      findings: 'Deep carious lesion reaching the pulp chamber. Four canals located, mesial canals narrow and curved.',
      findingsAr: 'تسوس عميق واصل لحجرة العصب. اتلقى أربع قنوات، والقنوات الوسطية ضيقة ومتقوسة.',
      diagnosis: 'Irreversible pulpitis, tooth 46',
      treatment: 'Access cavity, working length with apex locator, rotary preparation to 25/.06',
      recommendations: 'Obturation at the next visit. Avoid chewing on the tooth until restored.',
      status: 'SUBMITTED',
      submittedAt: cairo(-32, 13)
    }
  });
  await prisma.clinicalReport.create({
    data: {
      sessionId: mariamSessionIds[2],
      studentId: fatma.id,
      title: 'Session 3 · coronal restoration',
      titleAr: 'جلسة 3 · حشو التاج',
      findings: 'Canals obturated to length with no voids on the radiograph. Adequate remaining tooth structure.',
      findingsAr: 'القنوات اتحشيت بطولها من غير فراغات في الأشعة، ونسيج الضرس الباقي كفاية.',
      diagnosis: 'Root canal treated tooth 46 requiring coronal seal',
      treatment: 'Composite build-up with sectional matrix, occlusal adjustment',
      recommendations: 'Review in six months. Consider a cuspal coverage restoration.',
      status: 'SUBMITTED',
      submittedAt: cairo(-18, 12)
    }
  });
  await prisma.clinicalReport.create({
    data: {
      sessionId: dinaSessionIds[1],
      studentId: nada.id,
      title: 'Retention review · final photographs',
      titleAr: 'مراجعة التثبيت · صور نهائية',
      findings: 'Spacing closed, midline coincident, no relapse observed.',
      findingsAr: 'الفراغات اتقفلت، والخط النصفي متطابق، ومفيش أي رجوع للحالة.',
      diagnosis: 'Completed orthodontic treatment',
      treatment: 'Retention protocol with a clear retainer at night',
      recommendations: 'Night-time retainer for twelve months.',
      status: 'SUBMITTED',
      submittedAt: cairo(-30, 12)
    }
  });
  await prisma.clinicalReport.create({
    data: {
      sessionId: (await prisma.treatmentSession.findFirst({ where: { planId: planSalma.id, sessionNumber: 2 } }))!.id,
      studentId: yara.id,
      title: 'Session 2 · first activation',
      titleAr: 'جلسة 2 · أول تنشيط للنسج',
      findings: 'Archwire engaged, no ulceration. Oral hygiene fair around brackets.',
      findingsAr: 'السلك اتركب، ومفيش تقرحات. نظافة الفم حول البراكيت مقبولة.',
      diagnosis: 'Moderate anterior crowding, progressing as planned',
      treatment: '0.014 NiTi archwire activation',
      recommendations: 'Interdental brushing twice daily.',
      status: 'SUBMITTED',
      submittedAt: cairo(-2, 12)
    }
  });
  await prisma.clinicalReport.create({
    data: {
      sessionId: (await prisma.treatmentSession.findFirst({ where: { planId: planYoussef.id, sessionNumber: 3 } }))!.id,
      studentId: mina.id,
      title: 'Session 3 · lower right quadrant',
      titleAr: 'جلسة 3 · الربع السفلي يمين',
      findings: 'Pocket depths reduced to 3 mm. Bleeding on probing still present in the lower right first molar.',
      findingsAr: 'عمق الجيوب قل لـ 3 مم. لسه فيه نزيف عند السبر في الضرس السفلي الأول يمين.',
      diagnosis: 'Chronic generalised gingivitis, improving',
      treatment: 'Scaling and root planing under local anaesthesia',
      recommendations: 'Continue chlorhexidine rinse for one week.',
      status: 'DRAFT'
    }
  });

  // ---------------------------------------------------------------- reviews
  await prisma.review.create({
    data: {
      sessionId: mariamSessionIds[2],
      studentId: fatma.id,
      patientId: patients[4].id,
      rating: 5,
      comment: 'Fatma explained every step and the treatment was completely painless. The follow-up call the next day was a nice touch.',
      createdAt: cairo(-17, 18)
    }
  });
  await prisma.review.create({
    data: {
      sessionId: dinaSessionIds[1],
      studentId: nada.id,
      patientId: patients[8].id,
      rating: 4,
      comment: 'Very organised clinic and clear instructions about the retainer. Waiting time was a little long.',
      createdAt: cairo(-29, 17)
    }
  });

  const minaSession = await prisma.treatmentSession.findFirst({
    where: { planId: planYoussef.id, sessionNumber: 1 }
  });
  if (minaSession) {
    await prisma.review.create({
      data: {
        sessionId: minaSession.id,
        studentId: mina.id,
        patientId: patients[3].id,
        rating: 4,
        comment: 'Mina explained the gum treatment clearly and the cleaning was gentle. The clinic ran a little late.',
        createdAt: cairo(-15, 18)
      }
    });
  }

  // refresh rating aggregates from the reviews just written
  for (const studentId of [fatma.id, nada.id, mina.id]) {
    const reviews = await prisma.review.findMany({ where: { studentId } });
    await prisma.studentProfile.update({
      where: { userId: studentId },
      data: {
        ratingSum: reviews.reduce((sum, r) => sum + r.rating, 0),
        ratingCount: reviews.length
      }
    });
  }
  await prisma.studentProfile.update({ where: { userId: yara.id }, data: { completedSessions: 2 } });
  await prisma.studentProfile.update({ where: { userId: mina.id }, data: { completedSessions: 3 } });
  await prisma.studentProfile.update({ where: { userId: fatma.id }, data: { completedSessions: 6 } });
  await prisma.studentProfile.update({ where: { userId: nada.id }, data: { completedSessions: 4 } });
  await prisma.studentProfile.update({ where: { userId: ali.id }, data: { completedSessions: 1 } });
  await prisma.studentProfile.update({ where: { userId: ziad.id }, data: { completedSessions: 0 } });

  // --------------------------------------------------------------- payments
  await prisma.payment.create({
    data: {
      patientId: patients[4].id,
      planId: planMariam.id,
      reference: 'INSTA-2401-RCT46',
      amount: 1800,
      method: 'INSTAPAY',
      status: 'RELEASED',
      commission: 270,
      note: 'Root canal treatment, tooth 46',
      createdAt: cairo(-34, 9),
      verifiedAt: cairo(-33, 10),
      verifiedById: admin.id
    }
  });
  await prisma.payment.create({
    data: {
      patientId: patients[3].id,
      planId: planYoussef.id,
      reference: 'VFONE-88213-PERIO',
      amount: 1200,
      method: 'VODAFONE_CASH',
      status: 'PENDING',
      note: 'Periodontal treatment package, three of five sessions done',
      createdAt: cairo(-4, 14)
    }
  });
  await prisma.payment.create({
    data: {
      patientId: patients[2].id,
      planId: planSalma.id,
      reference: 'INSTA-5567-ORTH',
      amount: 2400,
      method: 'INSTAPAY',
      status: 'PENDING',
      note: 'Orthodontic treatment, six visits',
      createdAt: cairo(-2, 11)
    }
  });
  await prisma.payment.create({
    data: {
      patientId: patients[5].id,
      reference: 'CARD-9032-CONS',
      amount: 950,
      method: 'CARD',
      status: 'PENDING',
      note: 'Fractured incisor composite build-up',
      createdAt: cairo(-1, 16)
    }
  });
  await prisma.payment.create({
    data: {
      patientId: patients[6].id,
      reference: 'CASH-4410-BRIDGE',
      amount: 700,
      method: 'CASH',
      status: 'VERIFIED',
      commission: 105,
      note: 'Bridge assessment deposit',
      createdAt: cairo(-6, 12),
      verifiedAt: cairo(-5, 9),
      verifiedById: admin.id
    }
  });
  await prisma.payment.create({
    data: {
      patientId: patients[7].id,
      reference: 'VFONE-1190-PERIO',
      amount: 650,
      method: 'VODAFONE_CASH',
      status: 'REJECTED',
      note: 'Transfer reference could not be matched to a receipt',
      createdAt: cairo(-8, 10),
      verifiedAt: cairo(-7, 10),
      verifiedById: admin.id
    }
  });

  // ---------------------------------------------------------- notifications
  const notifications = [
    {
      userId: patients[0].id,
      title: 'Appointment confirmed',
      body: 'Your booking in Conservative Dentistry & Endodontics is confirmed. Please arrive ten minutes early with your university ID.',
      type: 'BOOKING',
      link: '/patient/appointments',
      read: false,
      day: -1
    },
    {
      userId: patients[0].id,
      title: 'Identity verified',
      body: 'Your national ID was reviewed and your account is verified. You can book appointments and open cases.',
      type: 'SYSTEM',
      link: '/patient/profile',
      read: true,
      day: -3
    },
    {
      userId: patients[0].id,
      title: 'Case received',
      body: 'Your case "Deep caries · upper right first molar" is waiting for a dental student in the endodontics section.',
      type: 'CASE',
      link: '/patient/progress',
      read: false,
      day: -4
    },
    {
      userId: patients[3].id,
      title: 'Session 3 completed',
      body: 'Scaling and root planing of the lower right quadrant was recorded. Open your progress to see the timeline.',
      type: 'TREATMENT',
      link: '/patient/progress',
      read: false,
      day: -5
    },
    {
      userId: patients[3].id,
      title: 'Payment pending verification',
      body: 'Your Vodafone Cash payment is in the verification queue. You will be notified once the administrator confirms it.',
      type: 'PAYMENT',
      link: '/patient',
      read: true,
      day: -4
    },
    {
      userId: patients[4].id,
      title: 'Treatment plan completed',
      body: 'All three sessions of your root canal treatment are complete. You can now review your student.',
      type: 'TREATMENT',
      link: '/patient/progress',
      read: false,
      day: -19
    },
    {
      userId: patients[2].id,
      title: 'Treatment plan ready',
      body: 'Yara Hossam created a six-session plan for your orthodontic case.',
      type: 'TREATMENT',
      link: '/patient/progress',
      read: true,
      day: -11
    },
    {
      userId: patients[8].id,
      title: 'Identity under review',
      body: 'Your identity information was submitted and is waiting for administrator review.',
      type: 'SYSTEM',
      link: '/patient/profile',
      read: false,
      day: -2
    },
    {
      userId: yara.id,
      title: 'Case assigned',
      body: 'Crowding of the upper anterior teeth is now your case. Build a treatment plan before the first session.',
      type: 'CASE',
      link: '/student/assignments',
      read: true,
      day: -12
    },
    {
      userId: mina.id,
      title: 'Subscription renews in 14 days',
      body: 'Your paid subscription is active until next month. Renew before it expires to keep selecting cases.',
      type: 'SYSTEM',
      link: '/student/performance',
      read: false,
      day: -1
    },
    {
      userId: fatma.id,
      title: 'New patient review',
      body: 'A patient rated your root canal session 5/5. Your average rating has been recalculated.',
      type: 'REPORT',
      link: '/student/performance',
      read: false,
      day: -17
    },
    {
      userId: ali.id,
      title: 'Free trial ends in 9 days',
      body: 'Activate a paid subscription to keep browsing and selecting patient cases.',
      type: 'SYSTEM',
      link: '/student/performance',
      read: false,
      day: 0
    },
    {
      userId: ziad.id,
      title: 'Welcome to DentHub',
      body: 'Your clinical account is ready. Browse available cases in oral surgery to start your rotation.',
      type: 'SYSTEM',
      link: '/student/cases',
      read: true,
      day: -8
    },
    {
      userId: admin.id,
      title: '3 payments awaiting verification',
      body: 'Three transfers are in the verification queue, including two orthodontic plans.',
      type: 'PAYMENT',
      link: '/admin/payments',
      read: false,
      day: 0
    },
    {
      userId: admin.id,
      title: '2 identities awaiting review',
      body: 'Dina Ayman Farouk and Omar Hisham El-Banna submitted identity evidence.',
      type: 'SYSTEM',
      link: '/admin/users',
      read: false,
      day: -1
    }
  ];

  for (const n of notifications) {
    await prisma.notification.create({
      data: {
        userId: n.userId,
        title: n.title,
        body: n.body,
        type: n.type,
        link: n.link,
        isRead: n.read,
        createdAt: cairo(n.day, 9)
      }
    });
  }

  // -------------------------------------------------------------- audit log
  const audit = [
    { actorId: admin.id, action: 'IDENTITY_VERIFIED', entity: 'PatientProfile', day: -40 },
    { actorId: admin.id, action: 'CREATE_SECTION', entity: 'Section', day: -60 },
    { actorId: admin.id, action: 'VERIFY_PAYMENT', entity: 'Payment', day: -33 },
    { actorId: admin.id, action: 'ASSIGN_CASE', entity: 'PatientCase', day: -12 },
    { actorId: yara.id, action: 'SELECT_CASE', entity: 'PatientCase', day: -12 },
    { actorId: fatma.id, action: 'SUBMIT_CLINICAL_REPORT', entity: 'ClinicalReport', day: -18 },
    { actorId: mina.id, action: 'COMPLETE_SESSION', entity: 'TreatmentSession', day: -5 },
    { actorId: patients[4].id, action: 'BOOK_APPOINTMENT', entity: 'Appointment', day: -35 }
  ];
  for (const a of audit) {
    await prisma.auditLog.create({
      data: { actorId: a.actorId, action: a.action, entity: a.entity, createdAt: cairo(a.day, 12) }
    });
  }

  for (const [reason, reasonAr] of Object.entries(reasonsAr)) {
    await prisma.appointment.updateMany({ where: { reason }, data: { reasonAr } });
  }

  // ---------------------------------------------------- Arabic clinical copy
  const caseDescAr: Record<string, string> = {
    'Deep caries · upper right first molar':
      'المريضة بتشتكي من وجع حاد مع المشروبات الباردة من تلات أسابيع. الكشف بيبيّن تسوس عميق في الضرس 16 من غير أي علامة على انفتاح العصب.',
    'Impacted lower third molar':
      'الضرس 38 طالع جزء منه وفي التهاب حول التاج. المريض عنده سكر نوع تاني متحكم فيه، فالأفضل ميعاد الصبح وتغطية بمضاد حيوي.',
    'Fractured upper central incisor':
      'كسر من الدرجة التانية في الضرس 11 بعد إصابة في الملعب. مفيش حركة والعصب سليم. هنعمل بناء بالكومبوزيت بعد الأشعة.',
    'Crowding of the upper anterior teeth':
      'زحمة متوسطة في الأسنان الأمامية بنقص مساحة 4 مم. التقويم الثابت مخطط على ست زيارات بتنشيط شهري.',
    'Chronic generalised gingivitis':
      'التهاب في اللثة على كل الأسنان مع نزيف عند السبر. الخطة تنظيف كامل للفم وتعليم العناية بالفم على خمس جلسات.',
    'Irreversible pulpitis · root canal treatment':
      'الضرس 46 عنده التهاب عصب مؤكد باختبار البرودة. حشو العصب خلص على تلات زيارات مع حشوة كومبوزيت.',
    'Missing lower first molar · bridge assessment':
      'الضرس 36 اتخلع من سنتين. المريضة بتفضّل حل ثابت. كوبري تلات وحدات على تلات زيارات.',
    'Mild anterior spacing · clear aligner consult':
      'فراغات 2 مم في الفك العلوي. التقويم الشفاف خلص على زيارتين وبدأت مرحلة التثبيت.'
  };
  for (const [title, descriptionAr] of Object.entries(caseDescAr)) {
    await prisma.patientCase.updateMany({ where: { title }, data: { descriptionAr } });
  }

  const procedureAr: Record<string, string> = {
    'Upper and lower arch impressions and bracket bonding': 'طبعات الفك العلوي والسفلي وتركيب الحاصرات',
    'First archwire activation and oral hygiene review': 'أول تنشيط للسلك ومراجعة نظافة الفم',
    'Full-mouth supragingival scaling, upper right quadrant': 'تنظيف جير للفم كله، الربع العلوي يمين',
    'Scaling and root planing, upper left quadrant': 'تنظيف وتسوية الجذور، الربع العلوي شمال',
    'Scaling and root planing, lower right quadrant': 'تنظيف وتسوية الجذور، الربع السفلي يمين',
    'Scaling and root planing, lower left quadrant': 'تنظيف وتسوية الجذور، الربع السفلي شمال',
    'Access cavity, working length determination and biomechanical preparation':
      'فتح الضرس وتحديد طول القنوات والتحضير الميكانيكي',
    'Obturation of the mesial and distal canals': 'حشو القنوات الأمامية والخلفية',
    'Composite coronal restoration and occlusal adjustment': 'حشوة كومبوزيت وضبط الإطباق',
    'Aligner fitting and attachment placement': 'تركيب التقويم الشفاف والملحقات',
    'Retention review and final photographs': 'مراجعة التثبيت وتصوير نهائي',
    'Second activation': 'التنشيط التاني'
  };
  for (const [procedure, procedureArText] of Object.entries(procedureAr)) {
    await prisma.treatmentSession.updateMany({ where: { procedure }, data: { procedureAr: procedureArText } });
  }

  const notificationAr: Record<string, [string, string]> = {
    'Appointment confirmed': ['الميعاد اتأكد', 'حجزك في قسم علاج الأسنان التحفظي اتأكد. تعالى قبل الميعاد بعشر دقايق ومعاك الكارنيه الجامعي.'],
    'Identity verified': ['الهوية اتوثّقت', 'راجعنا البطاقة وحسابك بقى موثّق. تقدر تحجز وتفتح حالة.'],
    'Case received': ['استلمنا حالتك', 'حالة «تسوس عميق · الضرس الأول العلوي يمين» مستنية طالب أسنان في قسم حشو العصب.'],
    'Session 3 completed': ['الجلسة التالتة خلصت', 'اتسجل تنظيف وتسوية الجذور للربع السفلي يمين. افتح تقدّم العلاج تشوف الجدول.'],
    'Payment pending verification': ['الدفع مستني مراجعة', 'دفعتك على فودافون كاش في قائمة المراجعة. هنبلغك أول ما الإدارة تأكدها.'],
    'Treatment plan completed': ['خطة العلاج خلصت', 'التلات جلسات بتاعت حشو العصب خلصت. تقدر تقيّم الطالب دلوقتي.'],
    'Treatment plan ready': ['خطة العلاج جاهزة', 'ياسمين حسام عملت خطة ست جلسات لحالة التقويم بتاعتك.'],
    'Identity under review': ['الهوية تحت المراجعة', 'بياناتك اتبعتت ومستنية مراجعة الإدارة.'],
    'Case assigned': ['الحالة اتعيّنت لك', 'حالة زحمة الأسنان الأمامية بقت حالتك. اعمل خطة العلاج قبل أول جلسة.'],
    'Subscription renews in 14 days': ['اشتراكك بيتجدد بعد 14 يوم', 'اشتراكك شغّال لحد الشهر الجاي. جدّده قبل ما ينتهي عشان تفضل تختار حالات.'],
    'New patient review': ['تقييم جديد من مريض', 'مريض قيّم جلستك 5 من 5. متوسط تقييمك اتحدّث.'],
    'Free trial ends in 9 days': ['التجربة المجانية بتنتهي بعد 9 أيام', 'فعّل اشتراك مدفوع عشان تفضل تشوف وتختار حالات.'],
    'Welcome to DentHub': ['أهلاً بيك في DentHub', 'حسابك الإكلينيكي جاهز. شوف الحالات المتاحة في جراحة الفم عشان تبدأ التدريب.'],
    '3 payments awaiting verification': ['3 مدفوعات مستنية مراجعة', 'في تلات تحويلات في قائمة المراجعة، منهم خطتين تقويم.'],
    '2 identities awaiting review': ['هويتين مستنيين مراجعة', 'دينا أيمن فاروق وعمر هشام البنا بعتوا بياناتهم.']
  };
  for (const [title, [titleAr, bodyAr]] of Object.entries(notificationAr)) {
    await prisma.notification.updateMany({ where: { title }, data: { titleAr, bodyAr } });
  }

  const counts = {
    users: await prisma.user.count(),
    sections: await prisma.section.count(),
    slots: await prisma.slot.count(),
    appointments: await prisma.appointment.count(),
    cases: await prisma.patientCase.count(),
    sessions: await prisma.treatmentSession.count(),
    reports: await prisma.clinicalReport.count(),
    payments: await prisma.payment.count(),
    notifications: await prisma.notification.count()
  };
  console.log('Seed complete:', counts);
  console.log('Demo password for every seeded account: denthub123');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
