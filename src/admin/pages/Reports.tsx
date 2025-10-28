import React, { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/services/index';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar, Legend, CartesianGrid } from 'recharts';
import { useTranslation } from '@/lib/index';

const COLORS = ['#10E8E0', '#60a5fa', '#f97316', '#22c55e', '#eab308', '#ef4444'];

export default function Reports(){
  const { t } = useTranslation();
  const now = new Date();
  const from = new Date(now); from.setDate(now.getDate() - 13); from.setHours(0,0,0,0);
  const to = new Date(now); to.setHours(23,59,59,999);

  const tripsQ = useQuery({
    queryKey: ['reports-trips', from.toISOString(), to.toISOString()],
    queryFn: () => api.adminListTrips({ dateFrom: from.toISOString(), dateTo: to.toISOString(), page: 1, pageSize: 1000 }),
  });
  const statsQ = useQuery({ queryKey: ['reports-stats'], queryFn: api.adminGetStats });
  const paysQ = useQuery({ queryKey: ['reports-payments'], queryFn: () => api.adminListPayments({ page: 1, pageSize: 1000 }) });

  const tripsPerDay = useMemo(() => {
    const map: Record<string, number> = {};
    // Initialize 14 days range
    const cur = new Date(from);
    while (cur <= to) {
      const key = cur.toISOString().slice(0,10);
      map[key] = 0;
      cur.setDate(cur.getDate() + 1);
    }
    (tripsQ.data?.items || []).forEach((t: any) => {
      const key = String(t.scheduledTime || t.createdAt).slice(0,10);
      if (map[key] !== undefined) map[key] += 1;
    });
    return Object.entries(map).map(([date, count]) => ({ date, count }));
  }, [tripsQ.data]);

  const plansByStatus = useMemo(() => {
    const p = statsQ.data?.plans || { proposal: 0, confirmed: 0, completed: 0 };
    const items = [
      { name: 'Propuesta', value: Number(p.proposal || p.PROPOSAL || 0) },
      { name: 'Confirmado', value: Number(p.confirmed || p.CONFIRMED || 0) },
      { name: 'Completado', value: Number(p.completed || p.COMPLETED || 0) },
    ];
    return items;
  }, [statsQ.data]);

  const paymentsByStatus = useMemo(() => {
    const totals: Record<string, number> = { pending: 0, approved: 0, rejected: 0 };
    (paysQ.data?.items || []).forEach((p: any) => { totals[p.status] = (totals[p.status] || 0) + Number(p.amount || 0); });
    return [
      { status: 'pending', amount: totals.pending },
      { status: 'approved', amount: totals.approved },
      { status: 'rejected', amount: totals.rejected },
    ];
  }, [paysQ.data]);

  return (
    <div>
      <h1 className="text-2xl font-semibold mb-4">{t('admin.reports.title') || 'Reportes'}</h1>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <div className="p-4 bg-brand-surface rounded-lg border border-gray-800">
          <div className="mb-2 font-semibold">{t('admin.reports.cards.tripsPerDay') || 'Viajes por día (últimos 14)'}</div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={tripsPerDay} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                <XAxis dataKey="date" stroke="#94a3b8" tick={{ fontSize: 12 }} />
                <YAxis stroke="#94a3b8" tick={{ fontSize: 12 }} allowDecimals={false} />
                <Tooltip contentStyle={{ background: '#0b1220', border: '1px solid #1f2937' }} />
                <Legend />
                <Line type="monotone" dataKey="count" name={t('admin.reports.cards.trips') || 'Viajes'} stroke="#10E8E0" dot={false} strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="p-4 bg-brand-surface rounded-lg border border-gray-800">
          <div className="mb-2 font-semibold">{t('admin.reports.cards.plansByStatus') || 'Planes por estado'}</div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={plansByStatus} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} label>
                  {plansByStatus.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ background: '#0b1220', border: '1px solid #1f2937' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="p-4 bg-brand-surface rounded-lg border border-gray-800 xl:col-span-2">
          <div className="mb-2 font-semibold">{t('admin.reports.cards.paymentsByStatus') || 'Importes por estado de pago'}</div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={paymentsByStatus}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                <XAxis dataKey="status" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip contentStyle={{ background: '#0b1220', border: '1px solid #1f2937' }} />
                <Bar dataKey="amount" name={t('admin.reports.cards.amount') || 'Monto'} fill="#60a5fa" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
