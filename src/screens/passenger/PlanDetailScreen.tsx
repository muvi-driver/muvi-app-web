import React, { useState } from 'react';
import { WeeklyPlan, PlanStatus, Driver } from '@/types';
import { ArrowLeft, User } from 'lucide-react';
import { useTranslation } from '@/lib/index';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/services/index';

interface PlanDetailScreenProps {
  plan: WeeklyPlan;
  onBack: () => void;
}

const PlanDetailScreen: React.FC<PlanDetailScreenProps> = ({ plan, onBack }) => {
  const { t } = useTranslation();
  const [recargoOpen, setRecargoOpen] = useState(false);
  const { data: driver } = useQuery<Driver, Error>({
    queryKey: ['driverProfile', plan.driverId],
    queryFn: () => api.getDriverProfile(plan.driverId!),
    enabled: !!plan.driverId,
  });
  const { data: recargo, refetch: refetchRecargo, isFetching: recargoLoading } = useQuery<any, Error>({
    queryKey: ['planRecargo', plan.id],
    queryFn: () => api.getPlanRecargo(plan.id),
    enabled: false,
  });

  const statusBadge = () => {
    if (plan.status === PlanStatus.CONFIRMED) return <span className="text-xs font-bold px-2 py-1 rounded-full bg-green-900/80 text-green-300">{t('plans.status.confirmed', { driverName: driver?.name || '...' })}</span>;
    if (plan.status === PlanStatus.COMPLETED) return <span className="text-xs font-bold px-2 py-1 rounded-full bg-gray-700 text-gray-300">{t('plans.status.completed')}</span>;
    return <span className="text-xs font-bold px-2 py-1 rounded-full bg-yellow-900/60 text-yellow-300">{t('plans.status.proposal')}</span>;
  };

  return (
    <div className="h-full flex flex-col bg-brand-dark">
      <header className="flex items-center relative p-6 sticky top-0 z-20 bg-brand-dark border-b border-gray-800">
        <button onClick={onBack} className="absolute left-0 p-2"><ArrowLeft size={24} /></button>
        <h1 className="text-2xl font-bold text-brand-light text-center w-full">{plan.name}</h1>
      </header>

      <div className="space-y-4 flex-1 overflow-y-auto no-scrollbar px-6 pb-24 pt-3">
        <div className="bg-brand-surface-light p-4 rounded-2xl">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-brand-secondary">{t('plans.tripCount', { count: plan.schedule.length })}</p>
            </div>
            {statusBadge()}
          </div>
        </div>

        {plan.driverId && (
          <div className="bg-brand-surface-light p-4 rounded-2xl flex items-center gap-3">
            <div className="p-3 bg-brand-dark rounded-full">
              <User className="text-brand-accent" size={22} />
            </div>
            <div>
              <p className="font-semibold text-brand-light">{driver?.name || '...'}</p>
              <p className="text-sm text-brand-secondary">{driver?.vehicle} • {driver?.licensePlate}</p>
            </div>
          </div>
        )}

        <div className="bg-brand-surface-light p-4 rounded-2xl">
          <h2 className="text-lg font-semibold text-brand-light mb-2">{t('priceDetail.title')}</h2>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between"><span>{t('priceDetail.downPayment')}</span><b>${(((plan as any).pricing?.downPayment) || 0).toLocaleString()}</b></div>
            <div className="flex justify-between"><span>{t('priceDetail.balance')}</span><b>${(((plan as any).pricing?.balance) || 0).toLocaleString()}</b></div>
          </div>
        </div>

        {plan.status === PlanStatus.CONFIRMED && (
          <div className="bg-brand-surface-light p-4 rounded-2xl">
            <button
              className="w-full bg-brand-surface text-brand-secondary border border-gray-700 py-2 rounded-xl"
              onClick={async () => { setRecargoOpen(true); await refetchRecargo(); }}
              disabled={recargoLoading}
            >
              {t('plans.viewSurcharges') || 'Ver recargos (demoras, paradas, peajes)'}
            </button>
            {recargoOpen && recargo && (
              <div className="text-sm bg-brand-dark rounded-xl p-3 border border-gray-800 mt-2">
                <p className="flex justify-between"><span>{t('plans.delayMinutes') || 'Demora (min):'}</span><b>{recargo.demoraMinutes}</b></p>
                <p className="flex justify-between"><span>{t('plans.stopsCount') || 'Paradas:'}</span><b>{recargo.paradasCount}</b></p>
                <p className="flex justify-between"><span>{t('plans.tollsTotal') || 'Peajes:'}</span><b>${recargo.peajesTotal}</b></p>
                <p className="flex justify-between"><span>{t('plans.surchargeTotal') || 'Recargos totales:'}</span><b>${recargo.total}</b></p>
              </div>
            )}
          </div>
        )}

        <div className="bg-brand-surface-light p-4 rounded-2xl">
          <h2 className="text-lg font-semibold text-brand-light mb-2">Semana</h2>
          <div className="text-sm divide-y divide-gray-800">
            {plan.schedule.map((s, idx) => (
              <div key={idx} className="py-2 flex justify-between">
                <span className="text-brand-secondary">{s.dayOfWeek}</span>
                <span className="text-brand-light">{s.time}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PlanDetailScreen;
