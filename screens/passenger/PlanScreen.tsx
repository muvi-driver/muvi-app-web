import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { useUserStore } from '../../store/userStore';
import { api } from '../../services/api';
import { WeeklyPlan, PlanStatus, Driver, UserRole } from '../../types';
import { useTranslation } from '../../lib/i18n';
import { ArrowLeft, PlusCircle } from 'lucide-react';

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

    const { data: plans, isLoading, error } = useQuery<WeeklyPlan[], Error>({
        queryKey: ['weeklyPlans', user?.id, UserRole.PASSENGER],
        queryFn: () => api.getWeeklyPlans(user!.id, UserRole.PASSENGER),
        enabled: !!user,
        refetchInterval: 5000, // Poll for status changes
    });
    
    return (
        <div className="p-6 h-full flex flex-col">
            <header className="flex items-center mb-6 relative">
                <button onClick={onBack} className="absolute left-0 p-2"><ArrowLeft size={24} /></button>
                <h1 className="text-2xl font-bold text-brand-light text-center w-full">{t('plans.title')}</h1>
            </header>
            
            <p className="text-brand-secondary text-center mb-6">{t('plans.subtitle')}</p>

            <div className="flex-1 overflow-y-auto space-y-4 no-scrollbar">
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

            <div className="pt-4 mt-auto">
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