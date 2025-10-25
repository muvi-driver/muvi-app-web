import React, { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useUserStore } from '../../store/userStore';
import { api } from '../../services/api';
import { WeeklyPlan, PlanTripDefinition } from '../../types';
import { useTranslation } from '../../lib/i18n';
import { ArrowLeft, Loader2 } from 'lucide-react';
import WeeklyCalendarEditor from '../../components/passenger/WeeklyCalendarEditor';
import { useNotificationStore } from '../../store/notificationStore';

interface CreatePlanScreenProps {
    onPlanCreated: () => void;
    onBack: () => void;
}

const CreatePlanScreen: React.FC<CreatePlanScreenProps> = ({ onPlanCreated, onBack }) => {
    const { t } = useTranslation();
    const { user } = useUserStore();
    const addNotification = useNotificationStore(state => state.addNotification);
    const [name, setName] = useState('');
    const [schedule, setSchedule] = useState<PlanTripDefinition[]>([]);
    const queryClient = useQueryClient();

    const mutation = useMutation({
        mutationFn: (newPlan: Omit<WeeklyPlan, 'id' | 'status'>) => api.createWeeklyPlan(newPlan),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['weeklyPlans', user?.id] });
            onPlanCreated();
        }
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user || schedule.length === 0) {
            addNotification(t('errors.plan.addTrip'), 'error');
            return;
        };

        mutation.mutate({
            passengerId: user.id,
            passengerName: user.name,
            name,
            schedule,
            isActive: true,
            pausedWeeks: []
        });
    };

    return (
        <div className="p-6 h-full flex flex-col">
            <header className="flex items-center mb-6 relative">
                <button onClick={onBack} className="absolute left-0 p-2"><ArrowLeft size={24} /></button>
                <h1 className="text-2xl font-bold text-brand-light text-center w-full">{t('createPlan.title')}</h1>
            </header>
            
            <form onSubmit={handleSubmit} className="flex-1 flex flex-col overflow-hidden space-y-4">
                 <div>
                    <label className="text-sm font-medium text-brand-secondary">{t('createPlan.nameLabel')}</label>
                    <input type="text" value={name} onChange={e => setName(e.target.value)} placeholder={t('createPlan.namePlaceholder')} required className="w-full mt-1 p-3 bg-brand-dark border border-gray-700 rounded-xl" />
                </div>
                
                <div className="flex-1 flex flex-col overflow-hidden">
                    <label className="text-sm font-medium text-brand-secondary mb-2">{t('createPlan.scheduleTitle')}</label>
                    <WeeklyCalendarEditor schedule={schedule} setSchedule={setSchedule} />
                </div>

                <div className="pt-4 mt-auto">
                    <button type="submit" disabled={mutation.isPending || !name} className="w-full bg-brand-accent text-brand-dark font-bold py-3 rounded-xl flex items-center justify-center disabled:opacity-50">
                        {mutation.isPending && <Loader2 className="animate-spin mr-2" />}
                        {t('createPlan.submitButton')}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default CreatePlanScreen;