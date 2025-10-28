import React, { useState } from 'react';
import { useUserStore } from '@/store/index';
import { User, CreditCard, LogOut, Phone, CalendarClock } from 'lucide-react';
import { useTranslation } from '@/lib/index';
import { PassengerScreen } from './PassengerApp';
import { useNotificationStore } from '@/store/index';

interface ProfileScreenProps {
    navigateTo: (screen: PassengerScreen) => void;
}

const ProfileScreen: React.FC<ProfileScreenProps> = ({ navigateTo }) => {
    const { t } = useTranslation();
    const { user, logout } = useUserStore();
    const addNotification = useNotificationStore(s => s.addNotification);
    const [name, setName] = useState<string>(user?.name || '');
    const [phone, setPhone] = useState<string>(user?.phone || '');

    return (
        <div className="h-full flex flex-col bg-brand-dark">
            <header className="p-6 sticky top-0 z-20 bg-brand-dark border-b border-gray-800">
                <h1 className="text-2xl font-bold text-brand-light">{t('profile.title')}</h1>
                <p className="text-brand-secondary">{t('profile.subtitle')}</p>
            </header>

            <div className="flex-1 space-y-6 overflow-y-auto no-scrollbar px-6 pb-24 pt-3">
                <div className="p-4 bg-brand-surface-light rounded-2xl flex items-center space-x-4">
                    <div className="p-3 bg-brand-dark rounded-full">
                       <User className="text-brand-accent" size={24} />
                    </div>
                    <div>
                        <p className="font-bold text-brand-light">{user?.name}</p>
                        <p className="text-sm text-brand-secondary">{user?.email}</p>
                    </div>
                </div>

                <div className="space-y-2">
                    <h2 className="text-lg font-semibold text-brand-light px-2">{t('profile.settings')}</h2>
                    <div className="p-4 bg-brand-surface-light rounded-2xl space-y-3">
                        <div>
                            <label className="text-sm text-brand-secondary">Nombre</label>
                            <input value={name} onChange={(e)=>setName(e.target.value)} className="w-full mt-1 p-3 bg-brand-dark border border-gray-700 rounded-xl" />
                        </div>
                        <div>
                            <label className="text-sm text-brand-secondary">Teléfono</label>
                            <input value={phone} onChange={(e)=>setPhone(e.target.value)} className="w-full mt-1 p-3 bg-brand-dark border border-gray-700 rounded-xl" />
                        </div>
                        <div className="text-right">
                            <button onClick={() => addNotification('Datos guardados (local)', 'success')} className="px-4 py-2 rounded bg-brand-accent text-brand-dark font-semibold">Guardar</button>
                        </div>
                    </div>
                    <button onClick={() => navigateTo('plans')} className="w-full text-left p-4 bg-brand-surface-light rounded-2xl flex items-center space-x-4 hover:bg-gray-800 transition-colors">
                        <CalendarClock className="text-brand-secondary" />
                        <span className="text-brand-light">{t('profile.weeklyPlans')}</span>
                    </button>
                     <button className="w-full text-left p-4 bg-brand-surface-light rounded-2xl flex items-center space-x-4 hover:bg-gray-800 transition-colors">
                        <CreditCard className="text-brand-secondary" />
                        <span className="text-brand-light">{t('profile.paymentMethods')}</span>
                    </button>
                    <button onClick={() => navigateTo('support')} className="w-full text-left p-4 bg-brand-surface-light rounded-2xl flex items-center space-x-4 hover:bg-gray-800 transition-colors">
                        <Phone className="text-brand-secondary" />
                        <span className="text-brand-light">{t('profile.support')}</span>
                    </button>
                </div>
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