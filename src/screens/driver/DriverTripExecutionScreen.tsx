import React, { useEffect, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Trip, TripStatus } from '@/types';
import { api } from '@/services/index';
import { Navigation, Minus, Plus, Save, Phone, AlertTriangle } from 'lucide-react';
import { useTranslation } from '@/lib/index';
import MapDisplay from "@/components/shared/map/MapDisplay";

interface DriverTripExecutionScreenProps {
    trip: Trip;
    onEndTrip: () => void;
}

const DriverTripExecutionScreen: React.FC<DriverTripExecutionScreenProps> = ({ trip, onEndTrip }) => {
    const { t } = useTranslation();
    const [currentStatus, setCurrentStatus] = useState<TripStatus>(trip.status);
    const [delayMin, setDelayMin] = useState<number>(0);
    const [stops, setStops] = useState<number>(0);
    const [tolls, setTolls] = useState<number>(0);
    const [savingRecargo, setSavingRecargo] = useState<boolean>(false);
    const [showReport, setShowReport] = useState<boolean>(false);
    const [reportText, setReportText] = useState<string>('');
    const [isReporting, setIsReporting] = useState<boolean>(false);
    const queryClient = useQueryClient();
    
    const updateStatusMutation = useMutation<Trip, Error, { tripId: string; status: TripStatus }>({
        mutationFn: ({ tripId, status }) => api.updateTripStatus(tripId, status),
        onSuccess: (data) => {
            setCurrentStatus(data.status);
            queryClient.invalidateQueries({ queryKey: ['trips'] });
            if (data.status === TripStatus.COMPLETED) {
                setTimeout(() => onEndTrip(), 1000);
            }
        },
    });

    const handleUpdateStatus = (status: TripStatus) => {
        updateStatusMutation.mutate({ tripId: trip.id, status });
    };

    const getNextAction = () => {
        switch (currentStatus) {
            case TripStatus.DRIVER_ASSIGNED:
                return { label: t('execution.action.startToPickup'), nextStatus: TripStatus.DRIVER_EN_ROUTE };
            case TripStatus.DRIVER_EN_ROUTE:
                return { label: t('execution.action.arriveAtPickup'), nextStatus: TripStatus.DRIVER_AT_PICKUP };
            case TripStatus.DRIVER_AT_PICKUP:
                return { label: t('execution.action.startTrip'), nextStatus: TripStatus.IN_PROGRESS };
            case TripStatus.IN_PROGRESS:
                return { label: t('execution.action.endTrip'), nextStatus: TripStatus.COMPLETED };
            case TripStatus.COMPLETED:
                return { label: t('execution.action.completed'), nextStatus: TripStatus.COMPLETED, completed: true };
            default:
                return null;
        }
    };

    const nextAction = getNextAction();

    const canPersistRecargo = Boolean(trip.planId);

    const saveRecargo = async () => {
        if (!canPersistRecargo) return;
        setSavingRecargo(true);
        try {
            await api.setPlanRecargo(trip.planId!, { demoraMinutes: delayMin, paradasCount: stops, peajesTotal: tolls });
        } catch {}
        setSavingRecargo(false);
    };

    return (
        <div className="h-full flex flex-col bg-brand-dark">
            <header className="p-6">
                 <h1 className="text-2xl font-bold text-brand-light">{t('execution.title')}</h1>
                 <p className="text-brand-secondary truncate">{trip.origin.address} → {trip.destination.address}</p>
                 <div className="mt-3 flex gap-2">
                    <button className="inline-flex items-center gap-2 bg-brand-surface text-brand-secondary border border-gray-700 py-2 px-3 rounded-xl" onClick={() => window.open('tel:', '_self')}>
                        <Phone size={16} /> {t('execution.contactPassenger') || 'Contactar pasajero'}
                    </button>
                    <button className="inline-flex items-center gap-2 bg-brand-surface text-brand-secondary border border-gray-700 py-2 px-3 rounded-xl" onClick={() => setShowReport(true)}>
                        <AlertTriangle size={16} /> {t('execution.reportIssue') || 'Reportar problema'}
                    </button>
                 </div>
            </header>
            <div className="flex-1 bg-gray-700 relative overflow-hidden">
                <MapDisplay
                    origin={trip.origin}
                    destination={trip.destination}
                    routeGeometry={trip.routeGeometry}
                    isPicker={false}
                />
                <button className="absolute top-4 right-4 bg-brand-dark p-3 rounded-full shadow-lg">
                    <Navigation size={24} />
                </button>
            </div>
            <div className="p-6 bg-brand-surface rounded-t-2xl shadow-lg -mt-10 relative z-10 space-y-4">
                <div className="grid grid-cols-1 gap-3">
                    <div className="bg-brand-dark rounded-xl p-3">
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-sm text-brand-secondary">{t('execution.recordDelay')}</span>
                            <div className="flex items-center gap-2">
                                <button onClick={() => setDelayMin((v)=>Math.max(0, v-5))} className="p-2 bg-brand-surface-light rounded"><Minus size={16} /></button>
                                <span className="min-w-10 text-center font-semibold">{delayMin} min</span>
                                <button onClick={() => setDelayMin((v)=>v+5)} className="p-2 bg-brand-surface-light rounded"><Plus size={16} /></button>
                            </div>
                        </div>
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-sm text-brand-secondary">{t('execution.addStop')}</span>
                            <div className="flex items-center gap-2">
                                <button onClick={() => setStops((v)=>Math.max(0, v-1))} className="p-2 bg-brand-surface-light rounded"><Minus size={16} /></button>
                                <span className="min-w-10 text-center font-semibold">{stops}</span>
                                <button onClick={() => setStops((v)=>v+1)} className="p-2 bg-brand-surface-light rounded"><Plus size={16} /></button>
                            </div>
                        </div>
                        <div className="flex items-center justify-between">
                            <span className="text-sm text-brand-secondary">{t('execution.tolls')}</span>
                            <input type="number" inputMode="numeric" value={tolls} onChange={(e)=>setTolls(Math.max(0, Number(e.target.value)||0))} className="w-28 px-2 py-1 rounded bg-brand-surface-light border border-gray-700 text-right" />
                        </div>
                        <div className="mt-3 text-right">
                            <button onClick={saveRecargo} disabled={!canPersistRecargo || savingRecargo} className="inline-flex items-center gap-2 bg-brand-accent text-brand-dark font-semibold py-2 px-3 rounded-xl disabled:opacity-50">
                                <Save size={16} /> {savingRecargo ? t('execution.saving') : (t('execution.saveSurcharges') || 'Guardar recargos')}
                            </button>
                        </div>
                    </div>
                </div>
                {nextAction && (
                    <button
                        onClick={() => !nextAction.completed && handleUpdateStatus(nextAction.nextStatus)}
                        disabled={updateStatusMutation.isPending || nextAction.completed}
                        className="w-full bg-brand-accent text-brand-dark font-bold py-4 rounded-2xl text-lg hover:bg-opacity-90 transition-all duration-300 disabled:opacity-50 disabled:bg-green-500"
                    >
                        {updateStatusMutation.isPending ? t('execution.updating') : nextAction.label}
                    </button>
                )}
            </div>

            {showReport && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={() => setShowReport(false)}>
                    <div className="w-full max-w-lg bg-brand-surface rounded-lg p-4" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-between mb-3">
                            <h2 className="text-lg font-semibold">{t('execution.reportTitle') || 'Reportar problema'}</h2>
                            <button onClick={() => setShowReport(false)} className="text-brand-secondary hover:text-brand-light">Cerrar</button>
                        </div>
                        <p className="text-sm text-brand-secondary mb-3">{t('execution.reportHint') || 'Describe el problema. Nuestro equipo revisará el caso.'}</p>
                        <textarea value={reportText} onChange={(e)=>setReportText(e.target.value)} className="w-full h-28 px-3 py-2 rounded bg-brand-dark text-brand-light border border-gray-700 outline-none" />
                        <div className="mt-3 flex justify-end gap-2">
                            <button onClick={() => setShowReport(false)} className="px-4 py-2 rounded bg-brand-surface text-brand-secondary border border-gray-700">{t('common.cancel') || 'Cancelar'}</button>
                            <button
                              disabled={isReporting || reportText.trim().length === 0}
                              onClick={async () => {
                                try {
                                  setIsReporting(true);
                                  await api.driverReportTrip(trip.id, reportText.trim());
                                  setShowReport(false);
                                  setCurrentStatus(TripStatus.CANCELLED);
                                  setTimeout(() => onEndTrip(), 500);
                                } finally {
                                  setIsReporting(false);
                                }
                              }}
                              className="px-4 py-2 rounded bg-brand-accent text-brand-dark font-semibold disabled:opacity-50"
                            >{isReporting ? (t('execution.saving') || 'Enviando...') : (t('execution.submitReport') || 'Enviar reporte')}</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default DriverTripExecutionScreen;