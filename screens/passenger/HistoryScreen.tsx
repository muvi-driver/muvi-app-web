import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../services/api';
import { useUserStore } from '../../store/userStore';
import { WeeklyPlan, UserRole, PlanStatus } from '../../types';
import { useTranslation } from '../../lib/i18n';
import Rating from '../../components/shared/Rating';

const HistoryScreen = () => {
    const { t } = useTranslation();
    const { user } = useUserStore();
    const { data: plans, isLoading, error } = useQuery<WeeklyPlan[], Error>({
        queryKey: ['weeklyPlans', user?.id, UserRole.PASSENGER],
        queryFn: () => api.getWeeklyPlans(user!.id, UserRole.PASSENGER),
        enabled: !!user,
    });

    const pastPlans = plans?.filter(p => p.status === PlanStatus.COMPLETED) || [];

    return (
        <div className="p-6 h-full flex flex-col">
            <header className="mb-6">
                <h1 className="text-2xl font-bold text-brand-light">{t('history.title')}</h1>
                <p className="text-brand-secondary">{t('history.subtitle')}</p>
            </header>

            <div className="flex-1 overflow-y-auto space-y-4 no-scrollbar">
                {isLoading && <p className="text-brand-secondary text-center pt-10">{t('loading.history')}</p>}
                {error && <p className="text-red-400 text-center pt-10">{t('errors.loadHistory')}</p>}
                
                {pastPlans.length > 0 ? (
                    pastPlans.map(plan => (
                        <div key={plan.id} className="bg-brand-surface-light p-4 rounded-2xl">
                             <p className="font-bold text-brand-light">{plan.name}</p>
                             <p className="text-sm text-brand-secondary mb-3">{t('history.completedOn', { date: new Date().toLocaleDateString('es-AR')})}</p>
                             <Rating
                                planId={plan.id}
                                currentRating={plan.passengerRating}
                                userRole={UserRole.PASSENGER}
                             />
                        </div>
                    ))
                ) : (
                    !isLoading && (
                        <div className="text-center py-20">
                            <p className="text-brand-secondary">{t('history.noHistory')}</p>
                        </div>
                    )
                )}
            </div>
        </div>
    );
};

export default HistoryScreen;