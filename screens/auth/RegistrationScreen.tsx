import React, { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { api } from '../../services/api';
import { User, UserRole } from '../../types';
import { ArrowLeft, CheckCircle } from 'lucide-react';
import { useTranslation } from '../../lib/i18n';

interface RegistrationScreenProps {
  initialRole: UserRole;
  onBackToLogin: () => void;
}

const RegistrationScreen: React.FC<RegistrationScreenProps> = ({ initialRole, onBackToLogin }) => {
  const { t } = useTranslation();
  const [step, setStep] = useState(1);
  const role = initialRole;
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    vehicle: '',
    licensePlate: '',
  });
  
  const mutation = useMutation<User, Error, { email: string; name: string; role: UserRole; vehicle?: string, licensePlate?: string }>({
      mutationFn: api.registerUser,
      onSuccess: () => {
          setStep(role === UserRole.DRIVER ? 3 : 2);
      }
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if (role === UserRole.PASSENGER) {
          mutation.mutate({ email: formData.email, name: formData.name, role, password: formData.password });
      } else {
          if(step === 1) {
              setStep(2);
          } else {
              mutation.mutate({ ...formData, role });
          }
      }
  }

  const renderStep1 = () => (
    <form onSubmit={handleSubmit} className="space-y-4">
      <h2 className="text-xl font-bold text-brand-light">{t('register.title')}</h2>
      <div>
        <label className="text-sm font-medium text-brand-secondary">{t('register.nameLabel')}</label>
        <input name="name" type="text" value={formData.name} onChange={handleChange} required className="w-full mt-1 p-3 bg-brand-dark border border-gray-700 rounded-xl outline-none" />
      </div>
      <div>
        <label className="text-sm font-medium text-brand-secondary">{t('register.emailLabel')}</label>
        <input name="email" type="email" value={formData.email} onChange={handleChange} required className="w-full mt-1 p-3 bg-brand-dark border border-gray-700 rounded-xl outline-none" />
      </div>
      <div>
        <label className="text-sm font-medium text-brand-secondary">{t('register.passwordLabel')}</label>
        <input name="password" type="password" value={formData.password} onChange={handleChange} required className="w-full mt-1 p-3 bg-brand-dark border border-gray-700 rounded-xl outline-none" />
      </div>
      <button type="submit" className="w-full bg-brand-accent text-brand-dark font-bold py-3 rounded-xl">
        {role === UserRole.PASSENGER ? t('register.submitButton') : t('register.nextButton')}
      </button>
    </form>
  );
  
  const renderDriverStep2 = () => (
    <form onSubmit={handleSubmit} className="space-y-4">
      <h2 className="text-xl font-bold text-brand-light">{t('register.vehicleTitle')}</h2>
      <div>
        <label className="text-sm font-medium text-brand-secondary">{t('register.vehicleLabel')}</label>
        <input name="vehicle" type="text" value={formData.vehicle} onChange={handleChange} placeholder={t('register.vehiclePlaceholder')} required className="w-full mt-1 p-3 bg-brand-dark border border-gray-700 rounded-xl outline-none" />
      </div>
      <div>
        <label className="text-sm font-medium text-brand-secondary">{t('register.licensePlateLabel')}</label>
        <input name="licensePlate" type="text" value={formData.licensePlate} onChange={handleChange} placeholder={t('register.licensePlatePlaceholder')} required className="w-full mt-1 p-3 bg-brand-dark border border-gray-700 rounded-xl outline-none" />
      </div>
       {mutation.isError && <p className="text-red-400 text-sm text-center">{mutation.error.message}</p>}
      <button type="submit" disabled={mutation.isPending} className="w-full bg-brand-accent text-brand-dark font-bold py-3 rounded-xl disabled:opacity-50">
        {mutation.isPending ? t('register.registering') : t('register.submitButton')}
      </button>
    </form>
  );

  const renderSuccess = () => (
    <div className="text-center flex flex-col items-center justify-center h-full">
        <CheckCircle className="w-20 h-20 text-brand-accent mb-4" />
        <h2 className="text-2xl font-bold text-brand-light">{t('register.successTitle')}</h2>
        <p className="text-brand-secondary mt-2">{t('register.successSubtitle')}</p>
        <button onClick={onBackToLogin} className="mt-8 bg-brand-accent text-brand-dark font-bold py-3 px-8 rounded-xl">{t('register.backToLogin')}</button>
    </div>
  );

  const currentView = () => {
      if (role === UserRole.PASSENGER) {
          return step === 1 ? renderStep1() : renderSuccess();
      }
      if (step === 1) return renderStep1();
      if (step === 2) return renderDriverStep2();
      return renderSuccess();
  }

  return (
    <div className="flex-1 flex flex-col">
       <header className="flex items-center mb-6 relative h-8">
            {(step === 2 && role === UserRole.DRIVER) && <button onClick={() => setStep(1)} className="absolute left-0 p-1"><ArrowLeft size={24} /></button>}
            <div className="w-full text-center">
                <h1 className="text-2xl font-bold text-brand-light">{t('register.header')}</h1>
                 <button onClick={onBackToLogin} className="text-sm text-brand-secondary hover:text-brand-light absolute right-0 top-2">{t('register.cancel')}</button>
            </div>
       </header>
       <div className="flex-1 flex flex-col justify-center">
            {currentView()}
       </div>
    </div>
  );
}

export default RegistrationScreen;