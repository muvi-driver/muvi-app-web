import React, { useState } from 'react';
import { useTranslation } from '../../lib/i18n';
import { useNotificationStore } from '../../store/notificationStore';
import { ArrowLeft, Send } from 'lucide-react';

interface SupportScreenProps {
    onBack: () => void;
}

const SupportScreen: React.FC<SupportScreenProps> = ({ onBack }) => {
    const { t } = useTranslation();
    const [message, setMessage] = useState('');
    const addNotification = useNotificationStore(state => state.addNotification);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        console.log("Support message sent:", message);
        addNotification("Tu mensaje ha sido enviado.", 'success');
        setMessage('');
        onBack();
    };

    return (
        <div className="p-6 h-full flex flex-col">
            <header className="flex items-center mb-6 relative">
                <button onClick={onBack} className="absolute left-0 p-2"><ArrowLeft size={24} /></button>
                <h1 className="text-2xl font-bold text-brand-light text-center w-full">{t('support.title')}</h1>
            </header>

            <p className="text-brand-secondary text-center mb-6">{t('support.subtitle')}</p>

            <form onSubmit={handleSubmit} className="flex-1 flex flex-col">
                <div className="flex-1">
                    <label htmlFor="message" className="text-sm font-medium text-brand-secondary">{t('support.messageLabel')}</label>
                    <textarea
                        id="message"
                        value={message}
                        onChange={e => setMessage(e.target.value)}
                        placeholder={t('support.messagePlaceholder')}
                        required
                        className="w-full h-48 mt-1 p-3 bg-brand-dark border border-gray-700 rounded-xl outline-none focus:ring-2 focus:ring-brand-accent resize-none"
                    />
                </div>
                <div className="pt-4">
                    <button
                        type="submit"
                        className="w-full bg-brand-accent text-brand-dark font-bold py-3 rounded-2xl flex items-center justify-center gap-2"
                    >
                        <Send size={18} />
                        {t('support.submitButton')}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default SupportScreen;