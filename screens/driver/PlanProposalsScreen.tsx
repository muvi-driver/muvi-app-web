import React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../services/api';
import { useUserStore } from '../../store/userStore';
import { WeeklyPlan } from '../../types';
import { useTranslation } from '../../lib/i18n';
import PlanProposalCard from '../../components/driver/PlanProposalCard';

const PlanProposalsScreen = () => {
    const { t } = useTranslation();
    const { user } = useUserStore();
    const queryClient = useQueryClient();

    const { data: proposals, isLoading, error } = useQuery<WeeklyPlan[], Error>({
        queryKey: ['planProposals'],
        queryFn: () => api.getPlanProposals(),
    });

    const acceptMutation = useMutation({
        mutationFn: (planId: string) => api.acceptWeeklyPlan(planId, user!.id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['planProposals'] });
            queryClient.invalidateQueries({ queryKey: ['trips', user?.id] });
            queryClient.invalidateQueries({ queryKey: ['weeklyPlans', user?.id] });
        }
    });

    return (
        <div className="p-6 h-full flex flex-col">
            <header className="mb-6">
                <h1 className="text-2xl font-bold text-brand-light">{t('driverProposals.title')}</h1>
                <p className="text-brand-secondary">{t('driverProposals.subtitle')}</p>
            </header>

            <div className="flex-1 overflow-y-auto space-y-4 no-scrollbar">
                {isLoading && <p className="text-brand-secondary text-center pt-10">{t('loading.proposals')}</p>}
                {error && <p className="text-red-400 text-center pt-10">{t('errors.loadProposals')}</p>}

                {proposals && proposals.length > 0 ? (
                    proposals.map(plan => (
                        <PlanProposalCard 
                            key={plan.id}
                            plan={plan}
                            onAccept={acceptMutation.mutate}
                            isAccepting={acceptMutation.isPending && acceptMutation.variables === plan.id}
                        />
                    ))
                ) : (
                    !isLoading && (
                        <div className="text-center py-20">
                            <p className="text-brand-secondary">{t('driverProposals.noProposals')}</p>
                        </div>
                    )
                )}
            </div>
        </div>
    );
};

export default PlanProposalsScreen;