import React, { useState } from 'react';
import { useUserStore } from '../../store/userStore';
import { api } from '../../services/api';
import { UserRole } from '../../types';
import RegistrationScreen from './RegistrationScreen';
import { useTranslation } from '../../lib/i18n';

const AuthScreen = () => {
  const { t } = useTranslation();
  const [view, setView] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState(''); // UI simulation only
  const [role, setRole] = useState<UserRole>(UserRole.PASSENGER);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const login = useUserStore((state) => state.login);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      const user = await api.authenticate(email, password);
      if (user && user.role === role) {
        login(user);
      } else {
        setError(t('auth.errorRoleMismatch', { role: role === UserRole.PASSENGER ? t('roles.passenger') : t('roles.driver') }));
      }
    } catch (err) {
      setError(t('auth.errorGeneric'));
    } finally {
      setLoading(false);
    }
  };
  
  return (
    <div className="w-full h-full bg-brand-surface rounded-2xl shadow-2xl shadow-accent-10 overflow-hidden flex flex-col p-8 justify-center">
      {view === 'login' ? (
        <>
          <h1 className="text-4xl font-bold text-brand-light mb-2 text-center">
            {role === UserRole.PASSENGER ? 'Muvi' : 'Muvi Driver'}
          </h1>
          <p className="text-brand-secondary text-center mb-8">{t('auth.loginSubtitle')}</p>
          
          <div className="flex items-center justify-center bg-brand-dark p-1 rounded-full mb-8">
            <button 
              onClick={() => setRole(UserRole.PASSENGER)}
              className={`w-1/2 py-2.5 text-sm font-semibold rounded-full transition-colors duration-300 ${role === UserRole.PASSENGER ? 'bg-brand-accent text-brand-dark' : 'text-brand-secondary'}`}
            >
              {t('auth.rolePassenger')}
            </button>
            <button 
              onClick={() => setRole(UserRole.DRIVER)}
              className={`w-1/2 py-2.5 text-sm font-semibold rounded-full transition-colors duration-300 ${role === UserRole.DRIVER ? 'bg-brand-accent text-brand-dark' : 'text-brand-secondary'}`}
            >
              {t('auth.roleDriver')}
            </button>
          </div>

          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <label htmlFor="email" className="text-sm font-medium text-brand-secondary">{t('auth.emailLabel')}</label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={role === UserRole.PASSENGER ? 'passenger@test.com' : 'driver@test.com'}
                className="w-full mt-1 p-3 bg-brand-dark border border-gray-700 rounded-xl focus:ring-2 focus:ring-brand-accent focus:border-brand-accent outline-none"
                required
              />
            </div>
            <div>
              <label htmlFor="password"  className="text-sm font-medium text-brand-secondary">{t('auth.passwordLabel')}</label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full mt-1 p-3 bg-brand-dark border border-gray-700 rounded-xl focus:ring-2 focus:ring-brand-accent focus:border-brand-accent outline-none"
                required
              />
            </div>
            {error && <p className="text-red-400 text-sm text-center">{error}</p>}
            <button type="submit" disabled={loading} className="w-full bg-brand-accent text-brand-dark font-bold py-3 rounded-xl hover:bg-opacity-90 transition-all duration-300 disabled:opacity-50">
              {loading ? t('auth.loggingIn') : t('auth.loginButton')}
            </button>
          </form>
          <p className="text-center text-sm text-brand-secondary mt-6">
            {t('auth.noAccount')}{' '}
            <button onClick={() => { setView('register'); setError(''); }} className="font-semibold text-brand-accent hover:underline">
                {t('auth.registerLink')}
            </button>
          </p>
        </>
      ) : (
        <RegistrationScreen initialRole={role} onBackToLogin={() => setView('login')} />
      )}
    </div>
  );
};

export default AuthScreen;