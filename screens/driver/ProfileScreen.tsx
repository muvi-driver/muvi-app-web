import React from 'react';
import { useUserStore } from '../../store/userStore';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../services/api';
import { LogOut, Car, ShieldCheck, Phone } from 'lucide-react';
import { Driver } from '../../types';
import { useTranslation } from '../../lib/i18n';
import { DriverScreen } from './DriverApp';

interface ProfileScreenProps {
    navigateTo: (screen: DriverScreen) => void;
}

const ProfileScreen: React.FC<ProfileScreenProps> = ({ navigateTo }) => {
    const { t } = useTranslation();
    const { user, logout } = useUserStore();
    const { data: driver, isLoading } = useQuery<Driver, Error>({
        queryKey: ['driverProfile', user?.id],
        queryFn: () => api.getDriverProfile(user!.id),
        enabled: !!user,
    });

    return (
        <div className="p-6 h-full flex flex-col">
            <header className="mb-6">
                <h1 className="text-2xl font-bold text-brand-light">{t('driverProfile.title')}</h1>
                <p className="text-brand-secondary">{t('driverProfile.subtitle')}</p>
            </header>

            <div className="flex-1 space-y-6">
                {isLoading ? <p>{t('loading.profile')}</p> : (
                    <>
                        <div className="p-4 bg-brand-surface-light rounded-2xl flex items-center space-x-4">
                            <img src={driver?.profilePictureUrl} alt={driver?.name} className="w-16 h-16 rounded-full"/>
                            <div>
                                <p className="font-bold text-brand-light">{driver?.name}</p>
                                <p className="text-sm text-brand-secondary">⭐ {driver?.rating} | Muvi Driver</p>
                            </div>
                        </div>

                        <div className="space-y-2">
                             <h2 className="text-lg font-semibold text-brand-light px-2">{t('driverProfile.vehicleTitle')}</h2>
                             <div className="w-full text-left p-4 bg-brand-surface-light rounded-2xl flex items-center space-x-4">
                                <Car className="text-brand-secondary" />
                                <div>
                                    <p className="text-brand-light font-semibold">{driver?.vehicle}</p>
                                    <p className="text-sm text-brand-secondary">{driver?.licensePlate}</p>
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
            
            <div className="pt-4 mt-auto">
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