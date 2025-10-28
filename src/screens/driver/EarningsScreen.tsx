import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/services/index';
import { useUserStore } from '@/store/index';
import { WeeklyPlan, UserRole, PlanStatus } from '@/types';
import { DollarSign, Calendar, Hash } from 'lucide-react';
import { useTranslation } from '@/lib/index';
import Rating from "@/components/shared/Rating";

const EarningsScreen = () => {
    const { t } = useTranslation();
    const { user } = useUserStore();
    const { data: plans, isLoading, error } = useQuery<WeeklyPlan[], Error>({
        queryKey: ['weeklyPlans', user?.id, UserRole.DRIVER],
        queryFn: () => api.getWeeklyPlans(user!.id, UserRole.DRIVER),
        enabled: !!user,
    });
    
    const completedPlans = plans?.filter(p => p.status === PlanStatus.COMPLETED) || [];
    const confirmedPlans = plans?.filter(p => p.status === PlanStatus.CONFIRMED) || [];

    const weeklyTotal = confirmedPlans.reduce((total, plan) => {
        // This is a rough estimation for the "current week" total.
        // A real implementation would sum up the priceDetails of trips for the current week.
        return total + plan.schedule.length * 15 * 650 * 0.91;
    }, 0);

    return (
        <div className="h-full flex flex-col bg-brand-dark">
            <header className="p-6 sticky top-0 z-20 bg-brand-dark border-b border-gray-800">
                <h1 className="text-2xl font-bold text-brand-light">{t('earnings.title')}</h1>
                <p className="text-brand-secondary">{t('earnings.subtitle')}</p>
            </header>

            <div className="bg-brand-accent p-4 rounded-2xl text-brand-dark mb-6 mx-6 mt-3">
                <p className="font-semibold">{t('earnings.currentWeek')}</p>
                <p className="text-4xl font-bold">${weeklyTotal.toLocaleString('es-AR', {maximumFractionDigits: 0})}</p>
                <p className="text-sm opacity-80">{t('earnings.nextPayout')}</p>
            </div>

            <h2 className="text-lg font-semibold text-brand-light mb-2 px-6">{t('earnings.payoutHistory')}</h2>
            <div className="flex-1 overflow-y-auto space-y-3 no-scrollbar px-6 pb-24">
                {isLoading && <p className="text-brand-secondary text-center pt-10">{t('loading.payouts')}</p>}
                {error && <p className="text-red-400 text-center pt-10">{t('errors.loadPayouts')}</p>}

                {completedPlans.length > 0 ? (
                    completedPlans.map(plan => (
                        <div key={plan.id} className="p-4 bg-brand-surface-light rounded-2xl">
                            <div className="flex justify-between items-center">
                                 <div>
                                    <p className="font-bold text-lg text-brand-light">{plan.name}</p>
                                    <p className="text-xs text-brand-secondary">con {plan.passengerName}</p>
                                 </div>
                                <span className="text-xs font-bold px-2 py-1 rounded-full text-green-300 bg-green-900/50">{t('earnings.paidStatus')}</span>
                            </div>
                            <div className="mt-4">
                               <Rating
                                 planId={plan.id}
                                 currentRating={plan.driverRating}
                                 userRole={UserRole.DRIVER}
                               />
                            </div>
                        </div>
                    ))
                ) : (
                    !isLoading && <p className="text-brand-secondary text-center py-10">{t('earnings.noPayouts')}</p>
                )}
            </div>
        </div>
    );
};

export default EarningsScreen;