import React, { useState } from 'react';
import { useUserStore } from '@/store/index';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/services/index';
import { LogOut, Car, ShieldCheck, Phone } from 'lucide-react';
import { Driver } from '@/types';
import { useTranslation } from '@/lib/index';
import { DriverScreen } from './DriverApp';
import { useNotificationStore } from '@/store/index';

interface ProfileScreenProps {
    navigateTo: (screen: DriverScreen) => void;
}

const ProfileScreen: React.FC<ProfileScreenProps> = ({ navigateTo }) => {
    const { t } = useTranslation();
    const { user, logout } = useUserStore();
    const addNotification = useNotificationStore(s => s.addNotification);
    const { data: driver, isLoading } = useQuery<Driver, Error>({
        queryKey: ['driverProfile', user?.id],
        queryFn: () => api.getDriverProfile(user!.id),
        enabled: !!user,
    });
    const [name, setName] = useState<string>(user?.name || '');
    const [phoneNumber, setPhoneNumber] = useState<string>((driver as any)?.phone || '');
    const [vehicle, setVehicle] = useState<string>(driver?.vehicle || '');
    const [licensePlate, setLicensePlate] = useState<string>(driver?.licensePlate || '');

    return (
        <div className="h-full flex flex-col bg-brand-dark">
            <header className="p-6 sticky top-0 z-20 bg-brand-dark border-b border-gray-800">
                <h1 className="text-2xl font-bold text-brand-light">{t('driverProfile.title')}</h1>
                <p className="text-brand-secondary">{t('driverProfile.subtitle')}</p>
            </header>

            <div className="flex-1 space-y-6 overflow-y-auto no-scrollbar px-6 pb-24 pt-3">
                {isLoading ? <p>{t('loading.profile')}</p> : (
                    <>
                        <div className="p-4 bg-brand-surface-light rounded-2xl space-y-4">
                            <div className="flex items-center space-x-4">
                                <img src={driver?.profilePictureUrl} alt={driver?.name} className="w-16 h-16 rounded-full"/>
                                <div>
                                    <p className="font-bold text-brand-light">{driver?.name || name}</p>
                                    <p className="text-sm text-brand-secondary">⭐ {driver?.rating} | Muvi Driver</p>
                                </div>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                <div>
                                    <label className="text-sm text-brand-secondary">Nombre</label>
                                    <input value={name} onChange={(e)=>setName(e.target.value)} className="w-full mt-1 p-3 bg-brand-dark border border-gray-700 rounded-xl" />
                                </div>
                                <div>
                                    <label className="text-sm text-brand-secondary">Teléfono</label>
                                    <input value={phoneNumber} onChange={(e)=>setPhoneNumber(e.target.value)} className="w-full mt-1 p-3 bg-brand-dark border border-gray-700 rounded-xl" />
                                </div>
                            </div>
                            <div className="text-right">
                                <button onClick={() => addNotification('Datos guardados (local)', 'success')} className="px-4 py-2 rounded bg-brand-accent text-brand-dark font-semibold">Guardar</button>
                            </div>
                        </div>

                        <div className="space-y-2">
                             <h2 className="text-lg font-semibold text-brand-light px-2">{t('driverProfile.vehicleTitle')}</h2>
                             <div className="w-full p-4 bg-brand-surface-light rounded-2xl space-y-3">
                                <div className="flex items-center space-x-3">
                                    <Car className="text-brand-secondary" />
                                    <div>
                                        <p className="text-brand-light font-semibold">Mi Vehículo</p>
                                        <p className="text-sm text-brand-secondary">Actualiza los datos del vehículo</p>
                                    </div>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                    <div>
                                        <label className="text-sm text-brand-secondary">Modelo</label>
                                        <input value={vehicle} onChange={(e)=>setVehicle(e.target.value)} className="w-full mt-1 p-3 bg-brand-dark border border-gray-700 rounded-xl" />
                                    </div>
                                    <div>
                                        <label className="text-sm text-brand-secondary">Patente</label>
                                        <input value={licensePlate} onChange={(e)=>setLicensePlate(e.target.value)} className="w-full mt-1 p-3 bg-brand-dark border border-gray-700 rounded-xl" />
                                    </div>
                                </div>
                                <div className="text-right">
                                    <button onClick={() => addNotification('Vehículo guardado (local)', 'success')} className="px-4 py-2 rounded bg-brand-accent text-brand-dark font-semibold">Guardar</button>
                                </div>
                            </div>
                            <div className="w-full text-left p-4 bg-brand-surface-light rounded-2xl flex items-center space-x-4">
                                <ShieldCheck className="text-brand-secondary" />
                                <div>
                                    <p className="text-brand-light font-semibold">{t('driverProfile.documentsTitle')}</p>
                                    <p className="text-sm text-green-400">{t('driverProfile.documentsStatus')}</p>
                                </div>
                            </div>
                            <button onClick={() => navigateTo('support')} className="w-full text-left p-4 bg-brand-surface-light rounded-2xl flex items-center space-x-4 hover:bg-gray-800 transition-colors">
                                <Phone className="text-brand-secondary" />
                                <span className="text-brand-light">{t('profile.support')}</span>
                            </button>
                        </div>
                    </>
                )}
            </div>

            <div className="pt-4 px-6 pb-6">
                <button
                    onClick={logout}
                    className="w-full bg-brand-surface-light text-red-400 font-bold py-3 rounded-2xl flex items-center justify-center gap-2 hover:bg-red-900/20 transition-all duration-300"
                >
                    <LogOut size={18} />
                    {t('profile.logoutButton')}
                </button>
            </div>
        </div>
    );
};

export default ProfileScreen;