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
import { useUserStore } from '../../store/userStore';
import AdminLogin from './AdminLogin';
import { api } from '../../services/api';
import { UserRole } from '../../types';

export default function AdminApp() {
  const { user, logout } = useUserStore();
  const isAdmin = user?.role === UserRole.ADMIN;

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
          <Link to="/admin" className="text-xl font-semibold">MUVI Admin</Link>
          <nav className="flex gap-4 text-sm">
            <NavLink
              to="/admin"
              end
              className={({ isActive }) =>
                `${isActive ? 'text-brand-accent' : 'text-brand-secondary'} transition-colors duration-200 hover:text-brand-light focus:outline-none focus:ring-2 focus:ring-brand-accent/40 rounded`
              }
            >
              Dashboard
            </NavLink>
            <NavLink
              to="/admin/users"
              className={({ isActive }) =>
                `${isActive ? 'text-brand-accent' : 'text-brand-secondary'} transition-colors duration-200 hover:text-brand-light focus:outline-none focus:ring-2 focus:ring-brand-accent/40 rounded`
              }
            >
              Users
            </NavLink>
            <NavLink
              to="/admin/drivers"
              className={({ isActive }) =>
                `${isActive ? 'text-brand-accent' : 'text-brand-secondary'} transition-colors duration-200 hover:text-brand-light focus:outline-none focus:ring-2 focus:ring-brand-accent/40 rounded`
              }
            >
              Drivers
            </NavLink>
            <NavLink
              to="/admin/plans"
              className={({ isActive }) =>
                `${isActive ? 'text-brand-accent' : 'text-brand-secondary'} transition-colors duration-200 hover:text-brand-light focus:outline-none focus:ring-2 focus:ring-brand-accent/40 rounded`
              }
            >
              Plans
            </NavLink>
            <NavLink
              to="/admin/trips"
              className={({ isActive }) =>
                `${isActive ? 'text-brand-accent' : 'text-brand-secondary'} transition-colors duration-200 hover:text-brand-light focus:outline-none focus:ring-2 focus:ring-brand-accent/40 rounded`
              }
            >
              Trips
            </NavLink>
            <NavLink
              to="/admin/payments"
              className={({ isActive }) =>
                `${isActive ? 'text-brand-accent' : 'text-brand-secondary'} transition-colors duration-200 hover:text-brand-light focus:outline-none focus:ring-2 focus:ring-brand-accent/40 rounded`
              }
            >
              Payments
            </NavLink>
            <NavLink
              to="/admin/payouts"
              className={({ isActive }) =>
                `${isActive ? 'text-brand-accent' : 'text-brand-secondary'} transition-colors duration-200 hover:text-brand-light focus:outline-none focus:ring-2 focus:ring-brand-accent/40 rounded`
              }
            >
              Payouts
            </NavLink>
            <NavLink
              to="/admin/reports"
              className={({ isActive }) =>
                `${isActive ? 'text-brand-accent' : 'text-brand-secondary'} transition-colors duration-200 hover:text-brand-light focus:outline-none focus:ring-2 focus:ring-brand-accent/40 rounded`
              }
            >
              Reports
            </NavLink>
            <NavLink
              to="/admin/settings"
              className={({ isActive }) =>
                `${isActive ? 'text-brand-accent' : 'text-brand-secondary'} transition-colors duration-200 hover:text-brand-light focus:outline-none focus:ring-2 focus:ring-brand-accent/40 rounded`
              }
            >
              Settings
            </NavLink>
          </nav>
          <div className="ml-auto flex items-center gap-3">
            <button
              onClick={async () => { try { await api.adminPurge(); alert('Base purgada'); } catch (e) { alert('Error al purgar'); } }}
              className="text-xs px-3 py-1.5 rounded bg-brand-surface-light text-brand-secondary hover:text-brand-light transition-colors"
            >
              Purgar datos
            </button>
            <button
              onClick={logout}
              className="text-xs px-3 py-1.5 rounded bg-brand-surface-light text-brand-secondary hover:text-brand-light transition-colors"
            >
              Salir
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
