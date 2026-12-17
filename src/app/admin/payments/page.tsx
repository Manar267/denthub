import { prisma } from '@/lib/db';
import { requireRole } from '@/lib/auth';
import { releasePaymentAction, verifyPaymentAction } from '@/lib/actions/admin';
import { Badge, Banner, Card, CardTitle, PageHeader, Stat, StatusBadge } from '@/components/ui';
import SuccessBurst from '@/components/SuccessBurst';
import { fmtDate, fmtMoney } from '@/lib/format';

export const dynamic = 'force-dynamic';

export default async function PaymentsPage({
  searchParams
}: {
  searchParams: { ok?: string; error?: string };
}) {
  await requireRole('ADMIN');

  const [payments, pendingAgg, verifiedAgg, releasedAgg] = await Promise.all([
    prisma.payment.findMany({
      include: { patient: true, plan: { include: { case: true } } },
      orderBy: [{ status: 'asc' }, { createdAt: 'desc' }]
    }),
    prisma.payment.aggregate({ where: { status: 'PENDING' }, _sum: { amount: true }, _count: true }),
    prisma.payment.aggregate({ where: { status: 'VERIFIED' }, _sum: { amount: true, commission: true } }),
    prisma.payment.aggregate({ where: { status: 'RELEASED' }, _sum: { amount: true, commission: true } })
  ]);

  const pending = payments.filter((p) => p.status === 'PENDING');
  const others = payments.filter((p) => p.status !== 'PENDING');

  return (
    <>
      <PageHeader
        eyebrow="Finance"
        title="Payment verification"
        subtitle="Match each transfer to its reference, confirm the amount, then release the funds once the treatment is complete."
      />

      {searchParams.ok ? <Banner title={searchParams.ok} /> : null}
      {searchParams.ok ? <SuccessBurst trigger={searchParams.ok} /> : null}
      {searchParams.error ? <Banner kind="error" title={searchParams.error} /> : null}

      <div className="mb-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Awaiting verification" value={pendingAgg._count} icon="card" hint={fmtMoney(pendingAgg._sum.amount ?? 0)} />
        <Stat label="Verified, not released" value={fmtMoney(verifiedAgg._sum.amount ?? 0)} icon="check" tone="tint" hint={`commission ${fmtMoney(verifiedAgg._sum.commission ?? 0)}`} />
        <Stat label="Released" value={fmtMoney(releasedAgg._sum.amount ?? 0)} icon="chart" tone="success" hint={`commission ${fmtMoney(releasedAgg._sum.commission ?? 0)}`} />
        <Stat label="Commission rate" value="15%" icon="spark" hint="applied on verification" />
      </div>

      <div className="space-y-5">
        <Card>
          <CardTitle title={`Verification queue (${pending.length})`} hint="A payment is verified only after the transfer reference is checked." />
          <div className="space-y-3">
            {pending.map((p) => (
              <div key={p.id} className="rounded-xl2 border border-line p-4">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="text-[14px] font-bold text-ink">{p.patient.fullName}</p>
                    <p className="mt-0.5 text-[12px] text-ink/50">
                      {p.reference} · {p.method.replace('_', ' ')} · {fmtDate(p.createdAt)}
                    </p>
                    <p className="mt-1 text-[11.5px] text-ink/45">{p.note ?? p.plan?.case.title ?? 'No note'}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[18px] font-bold text-ink">{fmtMoney(p.amount, p.currency)}</p>
                    <p className="text-[11px] text-ink/45">commission {fmtMoney(p.amount * 0.15)}</p>
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-line pt-3">
                  <form action={verifyPaymentAction}>
                    <input type="hidden" name="paymentId" value={p.id} />
                    <input type="hidden" name="decision" value="VERIFY" />
                    <button type="submit" className="pill-primary px-4 py-2 text-[12px]">Verify payment</button>
                  </form>
                  <form action={verifyPaymentAction}>
                    <input type="hidden" name="paymentId" value={p.id} />
                    <input type="hidden" name="decision" value="REJECT" />
                    <button type="submit" className="pill-danger px-4 py-2 text-[12px]">Reject</button>
                  </form>
                  <span className="ml-auto text-[11px] text-ink/40">Patient is notified either way.</span>
                </div>
              </div>
            ))}
            {pending.length === 0 ? <p className="text-[13px] text-ink/50">The queue is clear.</p> : null}
          </div>
        </Card>

        <Card>
          <CardTitle title="All transactions" hint="Verified payments release only when the treatment plan is completed." />
          <div className="table-wrap">
            <table className="tbl">
              <thead>
                <tr>
                  <th>Reference</th>
                  <th>Patient</th>
                  <th>Treatment</th>
                  <th>Amount</th>
                  <th>Commission</th>
                  <th>Status</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {others.map((p) => (
                  <tr key={p.id}>
                    <td className="font-mono text-[11.5px] text-ink/70">{p.reference}</td>
                    <td className="font-semibold text-ink">{p.patient.fullName}</td>
                    <td className="max-w-[220px] truncate text-ink/55">{p.plan?.case.title ?? p.note ?? '—'}</td>
                    <td className="font-semibold text-ink">{fmtMoney(p.amount, p.currency)}</td>
                    <td className="text-ink/55">{fmtMoney(p.commission)}</td>
                    <td><StatusBadge status={p.status} /></td>
                    <td className="text-right">
                      {p.status === 'VERIFIED' ? (
                        <form action={releasePaymentAction}>
                          <input type="hidden" name="paymentId" value={p.id} />
                          <button type="submit" className="text-[11.5px] font-semibold text-action hover:text-actionDeep">
                            Release funds
                          </button>
                        </form>
                      ) : p.status === 'RELEASED' ? (
                        <Badge tone="success">paid out</Badge>
                      ) : (
                        <span className="text-[11px] text-ink/35">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </>
  );
}
