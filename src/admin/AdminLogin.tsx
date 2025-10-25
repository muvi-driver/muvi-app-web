import React, { useState } from 'react';
import { useUserStore } from '../../store/userStore';
import { api } from '../../services/api';

export default function AdminLogin() {
  const login = useUserStore((s) => s.login);
  const [email, setEmail] = useState('facucercuetti@gmail.com');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await api.authenticate(email, password);
      if (!user) throw new Error('Credenciales inválidas');
      if (user.role !== 'ADMIN') throw new Error('Solo usuarios ADMIN');
      login(user);
    } catch (err: any) {
      setError(err?.message || 'Error de autenticación');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-[60vh] max-w-sm mx-auto p-6 bg-brand-surface rounded-2xl shadow-2xl shadow-accent-10">
      <h1 className="text-xl font-semibold mb-2 text-brand-light text-center">MUVI Admin</h1>
      <p className="text-sm text-brand-secondary text-center mb-6">Inicia sesión como administrador</p>
      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label className="text-sm text-brand-secondary" htmlFor="email">Email</label>
          <input id="email" type="email" value={email} onChange={(e)=>setEmail(e.target.value)}
                 className="w-full mt-1 p-3 bg-brand-dark border border-gray-700 rounded-xl focus:ring-2 focus:ring-brand-accent focus:border-brand-accent outline-none" required />
        </div>
        <div>
          <label className="text-sm text-brand-secondary" htmlFor="password">Contraseña</label>
          <input id="password" type="password" value={password} onChange={(e)=>setPassword(e.target.value)}
                 className="w-full mt-1 p-3 bg-brand-dark border border-gray-700 rounded-xl focus:ring-2 focus:ring-brand-accent focus:border-brand-accent outline-none" required />
        </div>
        {error && <p className="text-red-400 text-sm text-center">{error}</p>}
        <button type="submit" disabled={loading} className="w-full bg-brand-accent text-brand-dark font-bold py-3 rounded-xl hover:bg-opacity-90 transition-all duration-300 disabled:opacity-50">
          {loading ? 'Ingresando…' : 'Iniciar sesión'}
        </button>
      </form>
    </div>
  );
}
