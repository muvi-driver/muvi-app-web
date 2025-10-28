import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { DollarSign, Users, Car, CalendarClock } from 'lucide-react';
import { api } from '@/services/api';
import { useTranslation } from '@/lib/i18n';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';

export default function Dashboard() {
  const { t } = useTranslation();
  const { data, isLoading, isError } = useQuery({
    queryKey: ['admin-stats'],
    queryFn: api.adminGetStats,
    refetchInterval: 30_000,
  });

  const chartData = [
    { name: 'Propuestas', value: data?.plans.proposal ?? 0 },
    { name: 'Confirmados', value: data?.plans.confirmed ?? 0 },
    { name: 'Completados', value: data?.plans.completed ?? 0 },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">{t('admin.dashboard.title') || 'Tablero'}</h1>
        <p className="text-brand-secondary">Un resumen de la actividad reciente en la plataforma.</p>
      </div>

      {isLoading && <div className="text-brand-secondary">{t('admin.dashboard.loading') || 'Cargando métricas...'}</div>}
      {isError && <div className="text-red-400">{t('admin.dashboard.error') || 'Error al cargar métricas'}</div>}

      {data && (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          <StatCard 
            title="Ingresos (Últ. 7d)" 
            value={`${(data.revenue7d || 0).toLocaleString()}`}
            icon={<DollarSign className="h-5 w-5 text-brand-secondary" />} 
            description="Ingresos brutos de la última semana"
          />
          <StatCard 
            title="Total Usuarios" 
            value={data.users.total}
            icon={<Users className="h-5 w-5 text-brand-secondary" />} 
            description={`${data.users.drivers} Conductores, ${data.users.passengers} Pasajeros`}
          />
          <StatCard 
            title="Viajes (Últ. 7d)" 
            value={data.trips7d.completed}
            icon={<Car className="h-5 w-5 text-brand-secondary" />} 
            description={`${data.trips7d.scheduled} viajes programados`}
          />
          <StatCard 
            title="Planes Confirmados" 
            value={data.plans.confirmed}
            icon={<CalendarClock className="h-5 w-5 text-brand-secondary" />} 
            description={`${data.plans.proposal} propuestas pendientes`}
          />
        </div>
      )}

      <Card className="col-span-1 lg:col-span-2">
        <CardHeader>
          <CardTitle>Distribución de Planes</CardTitle>
        </CardHeader>
        <CardContent className="pl-2">
          <ResponsiveContainer width="100%" height={350}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-brand-border)" />
              <XAxis dataKey="name" stroke="var(--color-brand-secondary)" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis stroke="var(--color-brand-secondary)" fontSize={12} tickLine={false} axisLine={false} />
              <Tooltip cursor={{ fill: 'var(--color-brand-surface-light)' }} contentStyle={{ backgroundColor: 'var(--color-brand-surface)', border: '1px solid var(--color-brand-border)' }} />
              <Legend wrapperStyle={{ fontSize: '14px' }} />
              <Bar dataKey="value" name="Cantidad" fill="var(--color-brand-accent)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}

function StatCard({ title, value, icon, description }: { title: string, value: string | number, icon: React.ReactNode, description: string }) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        {icon}
      </CardHeader>
      <CardContent>
        <div className="text-3xl font-bold text-brand-light">{value}</div>
        <p className="text-xs text-brand-secondary pt-1">{description}</p>
      </CardContent>
    </Card>
  )
}
