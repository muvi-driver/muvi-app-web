import React, { useMemo } from 'react';
import { WeeklyPlan } from '../../types';
import { useTranslation } from '../../lib/i18n';
import { Map, DollarSign, Hash, Check } from 'lucide-react';

interface PlanProposalCardProps {
    plan: WeeklyPlan;
    onAccept: (planId: string) => void;
    isAccepting: boolean;
}

const PlanProposalCard: React.FC<PlanProposalCardProps> = ({ plan, onAccept, isAccepting }) => {
    const { t } = useTranslation();

    const { totalKm, totalEarnings } = useMemo(() => {
        // This is a rough estimation for display purposes.
        // A real app might pre-calculate this on the backend.
        const km = plan.schedule.length * 15; // Assume avg 15km per trip
        const earnings = km * 650 * 0.91; // Assume avg rate of 650, minus 9%
        return {
            totalKm: km,
            totalEarnings: earnings,
        };
    }, [plan.schedule]);

    return (
        <div className="bg-brand-surface-light p-4 rounded-2xl border border-gray-800 shadow-sm space-y-4">
            <div>
                <p className="font-bold text-brand-light text-lg">{plan.name}</p>
                <p className="text-sm text-brand-secondary">Propuesta de {plan.passengerName}</p>
            </div>
            <div className="grid grid-cols-3 gap-2 text-center text-xs">
                <div className="bg-brand-dark p-2 rounded-lg">
                    <Hash size={16} className="mx-auto text-brand-accent mb-1"/>
                    <p className="font-bold">{plan.schedule.length}</p>
                    <p className="text-brand-secondary">Viajes</p>
                </div>
                 <div className="bg-brand-dark p-2 rounded-lg">
                    <Map size={16} className="mx-auto text-brand-accent mb-1"/>
                    <p className="font-bold">~{totalKm.toFixed(0)} km</p>
                    <p className="text-brand-secondary">{t('driverProposals.totalDistance')}</p>
                </div>
                 <div className="bg-brand-dark p-2 rounded-lg">
                    <DollarSign size={16} className="mx-auto text-brand-accent mb-1"/>
                    <p className="font-bold">${totalEarnings.toLocaleString('es-AR', {maximumFractionDigits: 0})}</p>
                    <p className="text-brand-secondary">{t('driverProposals.estimatedEarnings')}</p>
                </div>
            </div>
            <button
                onClick={() => onAccept(plan.id)}
                disabled={isAccepting}
                className="w-full bg-brand-accent text-brand-dark font-bold py-3 rounded-xl flex items-center justify-center gap-2 text-md hover:bg-opacity-90 transition-all duration-300 disabled:opacity-50"
            >
                <Check size={20} />
                {isAccepting ? t('driverProposals.accepting') : t('driverProposals.acceptButton')}
            </button>
        </div>
    );
}

export default PlanProposalCard;