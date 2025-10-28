import React, { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useUserStore } from '@/store/userStore';
import { api } from '@/services/api';
import { WeeklyPlan, PlanTripDefinition } from '@/types';
import { useTranslation } from '@/lib/i18n';
import { ArrowLeft, Loader2 } from 'lucide-react';
import WeeklyCalendarEditor from '@/components/passenger/WeeklyCalendarEditor';
import { useNotificationStore } from '@/store/notificationStore';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';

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
    const [selectedDays, setSelectedDays] = useState<number[]>([]);
    const weekDaysOrder = [1, 2, 3, 4, 5, 6, 0];

    const mutation = useMutation({
        mutationFn: (newPlan: Omit<WeeklyPlan, 'id' | 'status'>) => api.createWeeklyPlan(newPlan),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['weeklyPlans', user?.id] });
            onPlanCreated();
        }
    });

    const submitPlan = () => {
        if (!user || schedule.length === 0) {
            addNotification(t('errors.plan.addTrip'), 'error');
            return;
        }
        if (selectedDays.length === 0) {
            addNotification(t('errors.plan.selectDays') || 'Selecciona al menos un día de la semana próxima', 'error');
            return;
        }
        const allSelectedHaveTrips = selectedDays.every(d => schedule.some(s => s.dayOfWeek === d));
        if (!allSelectedHaveTrips) {
            addNotification(t('errors.plan.daysWithoutTrips') || 'Hay días seleccionados sin viajes configurados', 'error');
            return;
        }
        mutation.mutate({
            passengerId: user.id,
            passengerName: user.name,
            name,
            schedule,
            isActive: true,
            pausedWeeks: []
        });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        submitPlan();
    };

    return (
        <div className="h-full flex flex-col bg-brand-dark text-brand-light">
            <header className="flex items-center justify-center relative p-4 sticky top-0 z-20 bg-brand-dark/80 backdrop-blur-sm border-b border-brand-border">
                <Button onClick={onBack} variant="ghost" size="icon" className="absolute left-4">
                    <ArrowLeft size={24} />
                </Button>
                <h1 className="text-xl font-bold">{t('createPlan.title')}</h1>
            </header>
            
            <form onSubmit={handleSubmit} className="flex-1 flex flex-col overflow-hidden">
                <div className="flex-1 overflow-y-auto p-4 space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>{t('createPlan.nameLabel')}</CardTitle>
                            <CardDescription>{t('createPlan.namePlaceholder')}</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Input type="text" value={name} onChange={e => setName(e.target.value)} placeholder={t('createPlan.namePlaceholder')} required />
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>{t('createPlan.selectWeekDays') || 'Selecciona días de la próxima semana'}</CardTitle>
                            <CardDescription>{t('createPlan.daysHint') || 'Marca los días y agrega uno o más viajes en cada día.'}</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
                                {weekDaysOrder.map(d => (
                                    <Button
                                        key={d}
                                        type="button"
                                        variant={selectedDays.includes(d) ? 'default' : 'outline'}
                                        onClick={() => setSelectedDays(prev => prev.includes(d) ? prev.filter(x => x !== d) : [...prev, d])}
                                    >
                                        {t(`weekdays.short.${d}` as any, t(`weekdays.${d}` as any))}
                                    </Button>
                                ))}
                            </div>
                        </CardContent>
                    </Card>

                    <WeeklyCalendarEditor schedule={schedule} setSchedule={setSchedule} />
                </div>

                <div className="sticky bottom-0 z-10 p-4 bg-brand-dark/80 backdrop-blur-sm border-t border-brand-border">
                    <Button type="submit" size="lg" disabled={mutation.isPending || !name} className="w-full font-bold">
                        {mutation.isPending && <Loader2 className="animate-spin mr-2" />}
                        {t('createPlan.submitButton')}
                    </Button>
                </div>
            </form>
        </div>
    );
};

export default CreatePlanScreen;