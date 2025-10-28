import React, { useState } from 'react';
import { NavLink, Link, Outlet } from 'react-router-dom';
import { LayoutDashboard, Users, Car, CalendarClock, CreditCard, Wallet, BarChart3, Settings, LogOut, Database, Search, Bell, UserCircle, Menu, X } from 'lucide-react';
import { useUserStore } from '@/store/index';
import { api } from '@/services/index';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

export default function AdminLayout({ children }: { children?: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-brand-dark text-brand-light font-sans">
      <Sidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />
      <div className="lg:pl-72">
        <Header setSidebarOpen={setSidebarOpen} />
        <main className="py-10">
          <div className="px-4 sm:px-6 lg:px-8 animate-fade-in">
            {children ?? <Outlet />}
          </div>
        </main>
      </div>
    </div>
  );
}

function Sidebar({ sidebarOpen, setSidebarOpen }: { sidebarOpen: boolean, setSidebarOpen: (open: boolean) => void }) {
  const { logout } = useUserStore();

  const handlePurge = async () => {
    if (confirm('¿Estás seguro de que quieres purgar la base de datos? Esta acción no se puede deshacer.')) {
      try {
        await api.adminPurge();
        alert('Base de datos purgada con éxito.');
      } catch (e) {
        console.error(e);
        alert('Error al purgar la base de datos.');
      }
    }
  };

  return (
    <>
      {/* Mobile sidebar overlay */}
      <div className={`fixed inset-0 bg-brand-dark/80 z-40 lg:hidden ${sidebarOpen ? 'block' : 'hidden'}`} onClick={() => setSidebarOpen(false)} />

      {/* Sidebar */}
      <div className={`fixed top-0 left-0 h-full bg-brand-surface border-r border-brand-border w-72 z-50 lg:z-auto transition-transform duration-300 ease-in-out ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0`}>
        <div className="flex items-center justify-between h-16 px-6 border-b border-brand-border">
          <Link to="/admin" className="text-xl font-bold tracking-wider text-brand-accent hover:text-brand-accent-hover transition-colors">MUVI</Link>
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-brand-secondary">
            <X className="h-6 w-6" />
          </button>
        </div>
        <nav className="flex-1 py-6 px-4 space-y-2">
          <SideLink to="/admin" icon={<LayoutDashboard size={20} />} label="Dashboard" />
          <SideLink to="/admin/users" icon={<Users size={20} />} label="Users" />
          <SideLink to="/admin/drivers" icon={<Car size={20} />} label="Drivers" />
          <SideLink to="/admin/plans" icon={<CalendarClock size={20} />} label="Plans" />
          <SideLink to="/admin/trips" icon={<CalendarClock size={20} />} label="Trips" />
          <SideLink to="/admin/payments" icon={<CreditCard size={20} />} label="Payments" />
          <SideLink to="/admin/payouts" icon={<Wallet size={20} />} label="Payouts" />
          <SideLink to="/admin/reports" icon={<BarChart3 size={20} />} label="Reports" />
          <SideLink to="/admin/settings" icon={<Settings size={20} />} label="Settings" />
        </nav>
        <div className="px-4 py-6 border-t border-brand-border space-y-2">
          <Button variant="outline" size="sm" className="w-full justify-start" onClick={handlePurge}>
            <Database size={16} className="mr-2" />
            Purgar datos
          </Button>
          <Button variant="outline" size="sm" className="w-full justify-start" onClick={logout}>
            <LogOut size={16} className="mr-2" />
            Cerrar Sesión
          </Button>
        </div>
      </div>
    </>
  );
}

function Header({ setSidebarOpen }: { setSidebarOpen: (open: boolean) => void }) {
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b border-brand-border bg-brand-surface/80 px-4 backdrop-blur-sm sm:px-6">
      <button
        type="button"
        className="-m-2.5 p-2.5 text-brand-secondary lg:hidden"
        onClick={() => setSidebarOpen(true)}
      >
        <Menu className="h-6 w-6" />
      </button>
      <div className="flex-1">
        <form>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-brand-secondary" />
            <Input
              type="search"
              placeholder="Buscar transacciones, usuarios..."
              className="w-full max-w-md pl-10"
            />
          </div>
        </form>
      </div>
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon">
          <Bell className="h-5 w-5" />
        </Button>
        <Button variant="ghost" size="icon">
          <UserCircle className="h-6 w-6" />
        </Button>
      </div>
    </header>
  );
}

function SideLink({ to, icon, label }: { to: string; icon: React.ReactNode; label: string }) {
  return (
    <NavLink
      to={to}
      end={to === '/admin'}
      className={({ isActive }) =>
        `group flex items-center gap-3 px-4 py-2.5 rounded-lg transition-colors duration-200 text-sm font-medium ${
          isActive
            ? 'bg-brand-accent text-brand-dark'
            : 'text-brand-secondary hover:text-brand-light hover:bg-brand-surface-light'
        }`
      }
    >
      {icon}
      <span className="truncate">{label}</span>
    </NavLink>
  );
}
