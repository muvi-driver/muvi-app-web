import React, { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useUserStore } from '@/store/index';
import { api } from '@/services/index';
import { WeeklyPlan, PlanStatus, Driver, UserRole } from '@/types';
import { useTranslation } from '@/lib/index';
import { ArrowLeft, PlusCircle } from 'lucide-react';
import { useNotificationStore } from '@/store/index';
import PlanDetailScreen from './PlanDetailScreen';

interface PlanScreenProps {
    onCreatePlan: () => void;
    onBack: () => void;
}

const PlanStatusIndicator: React.FC<{ plan: WeeklyPlan }> = ({ plan }) => {
    const { t } = useTranslation();
    const { data: driver } = useQuery<Driver, Error>({
        queryKey: ['driverProfile', plan.driverId],
        queryFn: () => api.getDriverProfile(plan.driverId!),
        enabled: !!plan.driverId,
    });

    if (plan.status === PlanStatus.CONFIRMED) {
        return <p className="text-xs text-green-400">{t('plans.status.confirmed', { driverName: driver?.name || '...' })}</p>;
    }
     if (plan.status === PlanStatus.COMPLETED) {
        return <p className="text-xs text-gray-400">{t('plans.status.completed')}</p>;
    }
    return <p className="text-xs text-yellow-400">{t('plans.status.proposal')}</p>;
};

const PlanScreen: React.FC<PlanScreenProps> = ({ onCreatePlan, onBack }) => {
    const { t } = useTranslation();
    const { user } = useUserStore();
    const [recargoMap, setRecargoMap] = useState<Record<string, { demoraMinutes: number; paradasCount: number; peajesTotal: number; total: number }>>({});
    const addNotification = useNotificationStore(s => s.addNotification);
    const [selectedPlan, setSelectedPlan] = useState<WeeklyPlan | null>(null);

    const { data: plans, isLoading, error } = useQuery<WeeklyPlan[], Error>({
        queryKey: ['weeklyPlans', user?.id, UserRole.PASSENGER],
        queryFn: () => api.getWeeklyPlans(user!.id, UserRole.PASSENGER),
        enabled: !!user,
        refetchInterval: 5000, // Poll for status changes
    });
    
    if (selectedPlan) {
        return <PlanDetailScreen plan={selectedPlan} onBack={() => setSelectedPlan(null)} />;
    }

    return (
        <div className="h-full flex flex-col bg-brand-dark">
            <header className="flex items-center relative p-6 sticky top-0 z-20 bg-brand-dark border-b border-gray-800">
                <button onClick={onBack} className="absolute left-0 p-2"><ArrowLeft size={24} /></button>
                <h1 className="text-2xl font-bold text-brand-light text-center w-full">{t('plans.title')}</h1>
            </header>
            
            <p className="text-brand-secondary text-center px-6 pt-3">{t('plans.subtitle')}</p>

            <div className="flex-1 overflow-y-auto space-y-4 no-scrollbar px-6 pb-24 pt-3">
                {isLoading && <p className="text-brand-secondary text-center pt-10">{t('loading.plans')}</p>}
                {error && <p className="text-red-400 text-center pt-10">{t('errors.loadPlans')}</p>}
                
                {plans && plans.length > 0 ? (
                    plans.map(plan => (
                        <div key={plan.id} className="bg-brand-surface-light p-4 rounded-2xl">
                            <div className="flex justify-between items-start">
                                <div>
                                    <p className="font-bold text-brand-light">{plan.name}</p>
                                    <p className="text-sm text-brand-secondary">{t('plans.tripCount', { count: plan.schedule.length })}</p>
                                </div>
                                <span className={`text-xs font-bold px-3 py-1.5 rounded-full ${plan.isActive ? 'bg-green-900/80 text-green-300' : 'bg-gray-700 text-gray-300'}`}>
                                    {plan.isActive ? t('plans.active') : t('plans.paused')}
                                </span>
                            </div>
                            <div className="border-t border-gray-800 mt-3 pt-2">
                                <PlanStatusIndicator plan={plan} />
                                <div className="mt-3">
                                    <button
                                      className="w-full bg-brand-surface text-brand-secondary border border-gray-700 py-2 rounded-xl"
                                      onClick={() => setSelectedPlan(plan)}
                                    >
                                      {t('plans.viewDetail') || 'Ver detalle'}
                                    </button>
                                </div>
                                {plan.status === PlanStatus.PROPOSAL && (
                                    <div className="mt-3">
                                        <button
                                          className="w-full bg-brand-accent text-brand-dark font-semibold py-2 rounded-xl"
                                          onClick={async () => {
                                            try {
                                              addNotification('Redirigiendo a MercadoPago (anticipo 50%)...', 'info');
                                              const pref: any = await api.payReservation(plan.id);
                                              const url = pref?.init_point || pref?.sandbox_init_point || pref?.body?.init_point || pref?.body?.sandbox_init_point;
                                              if (url) window.location.href = url;
                                            } catch (e: any) {
                                              const msg = String(e?.message || e || '');
                                              if (msg.includes('PA_UNAUTHORIZED_RESULT_FROM_POLICIES')) {
                                                addNotification('No tienes permiso para pagar este plan o el plan no te pertenece.', 'error');
                                              } else if (msg.includes('invalid_plan_status')) {
                                                addNotification('El plan debe estar en estado Propuesta para pagar el anticipo.', 'error');
                                              } else if (msg.includes('MP_DISABLED')) {
                                                addNotification('Pago deshabilitado. Falta configurar MercadoPago en el servidor.', 'error');
                                              } else if (msg.includes('Unauthorized')) {
                                                addNotification('Sesión expirada. Inicia sesión nuevamente.', 'error');
                                              } else {
                                                addNotification('No se pudo iniciar el pago de anticipo', 'error');
                                              }
                                            }
                                          }}
                                        >
                                          {t('plans.payAdvance') || 'Pagar 50% (Reservar)'}
                                        </button>
                                    </div>
                                )}
                                {plan.status === PlanStatus.CONFIRMED && (
                                    <div className="mt-3 space-y-2">
                                        <button
                                          className="w-full bg-brand-surface text-brand-secondary border border-gray-700 py-2 rounded-xl"
                                          onClick={async () => {
                                            try {
                                              const r = await api.getPlanRecargo(plan.id);
                                              setRecargoMap(prev => ({ ...prev, [plan.id]: r as any }));
                                            } catch {}
                                          }}
                                        >
                                          {t('plans.viewSurcharges') || 'Ver recargos (demoras, paradas, peajes)'}
                                        </button>
                                        {recargoMap[plan.id] && (
                                          <div className="text-sm bg-brand-dark rounded-xl p-3 border border-gray-800">
                                            <p className="flex justify-between"><span>{t('plans.delayMinutes') || 'Demora (min):'}</span><b>{recargoMap[plan.id].demoraMinutes}</b></p>
                                            <p className="flex justify-between"><span>{t('plans.stopsCount') || 'Paradas:'}</span><b>{recargoMap[plan.id].paradasCount}</b></p>
                                            <p className="flex justify-between"><span>{t('plans.tollsTotal') || 'Peajes:'}</span><b>${recargoMap[plan.id].peajesTotal}</b></p>
                                            <p className="flex justify-between"><span>{t('plans.surchargeTotal') || 'Recargos totales:'}</span><b>${recargoMap[plan.id].total}</b></p>
                                          </div>
                                        )}
                                        <button
                                          className="w-full bg-brand-accent text-brand-dark font-semibold py-2 rounded-xl"
                                          onClick={async () => {
                                            try {
                                              addNotification('Redirigiendo a MercadoPago (saldo 50%)...', 'info');
                                              const pref: any = await api.payBalance(plan.id);
                                              const url = pref?.init_point || pref?.sandbox_init_point || pref?.body?.init_point || pref?.body?.sandbox_init_point;
                                              if (url) window.location.href = url;
                                            } catch (e: any) {
                                              const msg = String(e?.message || e || '');
                                              if (msg.includes('PA_UNAUTHORIZED_RESULT_FROM_POLICIES')) {
                                                addNotification('No tienes permiso para pagar este plan o el plan no te pertenece.', 'error');
                                              } else if (msg.includes('invalid_plan_status')) {
                                                addNotification('Para pagar saldo el plan debe estar Confirmado.', 'error');
                                              } else if (msg.includes('MP_DISABLED')) {
                                                addNotification('Pago deshabilitado. Falta configurar MercadoPago en el servidor.', 'error');
                                              } else if (msg.includes('Unauthorized')) {
                                                addNotification('Sesión expirada. Inicia sesión nuevamente.', 'error');
                                              } else {
                                                addNotification('No se pudo iniciar el pago de saldo', 'error');
                                              }
                                            }
                                          }}
                                        >
                                          {t('plans.payBalance') || 'Pagar saldo 50%'}
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))
                ) : (
                    !isLoading && (
                        <div className="text-center py-20">
                            <p className="text-brand-secondary">{t('plans.noPlans')}</p>
                            <p className="text-sm text-gray-500 mt-2">{t('plans.noPlansSubtitle')}</p>
                        </div>
                    )
                )}
            </div>

            <div className="p-6 border-t border-gray-800 bg-brand-dark sticky bottom-0 z-20">
                <button
                    onClick={onCreatePlan}
                    className="w-full bg-brand-accent text-brand-dark font-bold py-4 rounded-2xl flex items-center justify-center gap-2 text-lg"
                >
                    <PlusCircle size={24} />
                    {t('plans.createButton')}
                </button>
            </div>
        </div>
    );
};

export default PlanScreen;