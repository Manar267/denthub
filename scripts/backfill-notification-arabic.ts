/**
 * One-off backfill: give Arabic text to notifications that were created before the
 * actions wrote titleAr/bodyAr themselves. Safe to run more than once; it only touches
 * rows whose titleAr is still empty.
 *
 *   npx tsx scripts/backfill-notification-arabic.ts
 */
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

type Row = { title: string; body: string };

const TITLES: Record<string, string> = {
  'Appointment confirmed': 'الميعاد اتأكد',
  'Appointment cancelled': 'الميعاد اتلغى',
  'Appointment cancelled by the clinic': 'العيادة لغت الميعاد',
  'New patient review': 'تقييم جديد من مريض',
  'Case assigned': 'حالة اتسندت لك',
  'A case was assigned to you': 'حالة اتسندت لك',
  'A dental student took your case': 'طالب أسنان خد حالتك',
  'Your case is assigned': 'حالتك اتسندت',
  'Treatment plan ready': 'خطة العلاج جاهزة',
  'Welcome to DentHub': 'أهلاً بيك في DentHub',
  'Payment verified': 'الدفعة اتأكدت',
  'Payment could not be verified': 'الدفعة مااتأكدتش',
  'Identity verified': 'الهوية اتوثقت',
  'Identity rejected': 'الهوية اترفضت',
  'More evidence needed': 'محتاجين بيانات إضافية',
  'Next week slots are open': 'مواعيد الأسبوع الجاي متاحة'
};

function arabicTitle(title: string): string | null {
  if (TITLES[title]) return TITLES[title];
  const session = title.match(/^Session (\d+) completed$/);
  if (session) return `الجلسة ${session[1]} خلصت`;
  return null;
}

function arabicBody(row: Row): string {
  const { title, body } = row;

  const verified = body.match(/^Reference (\S+) for ([\d.]+) (\w+) is verified\.$/);
  if (verified) return `العملية ${verified[1]} بمبلغ ${verified[2]} ${verified[3]} اتأكدت.`;

  const rejected = body.match(/^Reference (\S+) was rejected\./);
  if (rejected) return `رقم العملية ${rejected[1]} اترفض. راجع التحويل وكلّم العيادة.`;

  const tookCase = body.match(/^Your case "(.*)" has been assigned to a dental student in (.*)\.$/);
  if (tookCase) return `حالتك "${tookCase[1]}" بقت مع طالب أسنان في ${tookCase[2]}.`;

  const assigned = body.match(/^Your case "(.*)" is now with a dental student in (.*)\.$/);
  if (assigned) return `"${assigned[1]}" بقت مع طالب أسنان في ${assigned[2]}.`;

  const plan = body.match(/^Your treatment plan for "(.*)" has (\d+) planned sessions\.$/);
  if (plan) return `خطة علاجك لحالة "${plan[1]}" فيها ${plan[2]} جلسة.`;

  const session = body.match(/^(.*) was recorded for your case "(.*)"\. Open your progress to see the updated timeline\.$/);
  if (session) return `${session[1]} اتسجلت في حالتك "${session[2]}". افتح تقدّمك تشوف الجدول المحدّث.`;

  if (title === 'Next week slots are open') {
    return 'مواعيد جديدة في العيادة اتنزلت. احجز قبل الخميس.';
  }

  const rating = body.match(/^A patient rated your session ([\d.]+)\/5\./);
  if (rating) return `مريض قيّم جلستك ${rating[1]}/5. متوسط تقييمك اتحدّث.`;

  switch (title) {
    case 'Appointment confirmed':
      return 'ميعادك اتأكد. متنساش تجيب كارنيه الجامعة معاك.';
    case 'Appointment cancelled':
      return 'حجزك اتلغى والميعاد رجع متاح.';
    case 'Appointment cancelled by the clinic':
      return 'العيادة لغت الميعاد ده. احجز ميعاد جديد من فضلك.';
    case 'Welcome to DentHub':
      return 'حسابك اتعمل. كمّل ملفك الطبي وتقدر تحجز ميعاد.';
    case 'Identity verified':
      return 'هويتك اتوثقت. تقدر تحجز مواعيد وتفتح حالات.';
    case 'Identity rejected':
      return 'هويتك مااتوثقتش. كلّم العيادة من فضلك.';
    case 'More evidence needed':
      return 'ابعت بيانات هويتك تاني.';
    case 'Payment verified':
      return 'الدفعة اتأكدت.';
    case 'Payment could not be verified':
      return 'الدفعة مااتأكدتش. راجع التحويل وكلّم العيادة.';
    case 'Case assigned':
    case 'A case was assigned to you':
      return 'حالة اتسندت لك. اعمل خطة علاج قبل أول جلسة.';
    case 'Your case is assigned':
      return 'حالتك اتسندت لطالب أسنان.';
    case 'A dental student took your case':
      return 'طالب أسنان خد حالتك.';
    case 'Treatment plan ready':
      return 'خطة علاجك جاهزة.';
    default:
      return 'عندك تحديث جديد على حسابك.';
  }
}

async function main() {
  const rows = await prisma.notification.findMany({
    where: { OR: [{ titleAr: null }, { titleAr: { equals: prisma.notification.fields.title } }] },
    select: { id: true, title: true, body: true }
  });

  let updated = 0;
  for (const row of rows) {
    const titleAr = arabicTitle(row.title);
    if (!titleAr) continue;
    await prisma.notification.update({
      where: { id: row.id },
      data: { titleAr, bodyAr: arabicBody(row) }
    });
    updated += 1;
  }

  const left = await prisma.notification.count({ where: { titleAr: null } });
  console.log(`backfilled ${updated} of ${rows.length} rows; ${left} still without Arabic`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
