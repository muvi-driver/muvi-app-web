import React from 'react';
import { Link, NavLink, Route, Routes } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import Users from './pages/Users';
import Drivers from './pages/Drivers';
import Plans from './pages/Plans';
import Trips from './pages/Trips';
import Payments from './pages/Payments';
import Payouts from './pages/Payouts';
import Reports from './pages/Reports';
import Settings from './pages/Settings';
import { useUserStore } from '@/store/index';
import AdminLogin from './AdminLogin';
import { api } from '@/services/index';
import { UserRole } from '@/types';
import { useTranslation } from '@/lib/index';

export default function AdminApp() {
  const { user, logout } = useUserStore();
  const isAdmin = user?.role === UserRole.ADMIN;
  const { t } = useTranslation();

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-brand-dark text-brand-light font-sans flex items-center justify-center p-6">
        <AdminLogin />
      </div>
    );
  }
  return (
    <div className="min-h-screen bg-brand-dark text-brand-light font-sans">
      <header className="px-6 py-4 bg-brand-surface shadow">
        <div className="max-w-6xl mx-auto flex items-center gap-6">
          <Link to="/admin" className="text-xl font-semibold">{t('admin.title') || 'MUVI Admin'}</Link>
          <nav className="flex gap-4 text-sm">
            <NavLink
              to="/admin"
              end
              className={({ isActive }) =>
                `${isActive ? 'text-brand-accent' : 'text-brand-secondary'} transition-colors duration-200 hover:text-brand-light focus:outline-none focus:ring-2 focus:ring-brand-accent/40 rounded`
              }
            >
              {t('admin.nav.dashboard')}
            </NavLink>
            <NavLink
              to="/admin/users"
              className={({ isActive }) =>
                `${isActive ? 'text-brand-accent' : 'text-brand-secondary'} transition-colors duration-200 hover:text-brand-light focus:outline-none focus:ring-2 focus:ring-brand-accent/40 rounded`
              }
            >
              {t('admin.nav.users')}
            </NavLink>
            <NavLink
              to="/admin/drivers"
              className={({ isActive }) =>
                `${isActive ? 'text-brand-accent' : 'text-brand-secondary'} transition-colors duration-200 hover:text-brand-light focus:outline-none focus:ring-2 focus:ring-brand-accent/40 rounded`
              }
            >
              {t('admin.nav.drivers')}
            </NavLink>
            <NavLink
              to="/admin/plans"
              className={({ isActive }) =>
                `${isActive ? 'text-brand-accent' : 'text-brand-secondary'} transition-colors duration-200 hover:text-brand-light focus:outline-none focus:ring-2 focus:ring-brand-accent/40 rounded`
              }
            >
              {t('admin.nav.plans')}
            </NavLink>
            <NavLink
              to="/admin/trips"
              className={({ isActive }) =>
                `${isActive ? 'text-brand-accent' : 'text-brand-secondary'} transition-colors duration-200 hover:text-brand-light focus:outline-none focus:ring-2 focus:ring-brand-accent/40 rounded`
              }
            >
              {t('admin.nav.trips')}
            </NavLink>
            <NavLink
              to="/admin/payments"
              className={({ isActive }) =>
                `${isActive ? 'text-brand-accent' : 'text-brand-secondary'} transition-colors duration-200 hover:text-brand-light focus:outline-none focus:ring-2 focus:ring-brand-accent/40 rounded`
              }
            >
              {t('admin.nav.payments')}
            </NavLink>
            <NavLink
              to="/admin/payouts"
              className={({ isActive }) =>
                `${isActive ? 'text-brand-accent' : 'text-brand-secondary'} transition-colors duration-200 hover:text-brand-light focus:outline-none focus:ring-2 focus:ring-brand-accent/40 rounded`
              }
            >
              {t('admin.nav.payouts')}
            </NavLink>
            <NavLink
              to="/admin/reports"
              className={({ isActive }) =>
                `${isActive ? 'text-brand-accent' : 'text-brand-secondary'} transition-colors duration-200 hover:text-brand-light focus:outline-none focus:ring-2 focus:ring-brand-accent/40 rounded`
              }
            >
              {t('admin.nav.reports')}
            </NavLink>
            <NavLink
              to="/admin/settings"
              className={({ isActive }) =>
                `${isActive ? 'text-brand-accent' : 'text-brand-secondary'} transition-colors duration-200 hover:text-brand-light focus:outline-none focus:ring-2 focus:ring-brand-accent/40 rounded`
              }
            >
              {t('admin.nav.settings')}
            </NavLink>
          </nav>
          <div className="ml-auto flex items-center gap-3">
            <button
              onClick={async () => { try { await api.adminPurge(); alert(t('admin.actions.purged') || 'Base purgada'); } catch (e) { alert(t('admin.actions.purgeError') || 'Error al purgar'); } }}
              className="text-xs px-3 py-1.5 rounded bg-brand-surface-light text-brand-secondary hover:text-brand-light transition-colors"
            >
              {t('admin.actions.purge')}
            </button>
            <button
              onClick={logout}
              className="text-xs px-3 py-1.5 rounded bg-brand-surface-light text-brand-secondary hover:text-brand-light transition-colors"
            >
              {t('admin.actions.logout')}
            </button>
          </div>
        </div>
      </header>
      <main className="max-w-6xl mx-auto p-6">
        <Routes>
          <Route index element={<Dashboard />} />
          <Route path="users" element={<Users />} />
          <Route path="drivers" element={<Drivers />} />
          <Route path="plans" element={<Plans />} />
          <Route path="trips" element={<Trips />} />
          <Route path="payments" element={<Payments />} />
          <Route path="payouts" element={<Payouts />} />
          <Route path="reports" element={<Reports />} />
          <Route path="settings" element={<Settings />} />
        </Routes>
      </main>
    </div>
  );
}
