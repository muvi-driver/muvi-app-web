import React from 'react';
import { useUserStore } from './store/userStore';
import PassengerApp from './screens/passenger/PassengerApp';
import DriverApp from './screens/driver/DriverApp';
import AuthScreen from './screens/auth/AuthScreen';
import { UserRole } from './types';
import Notification from './components/shared/Notification';
import { Routes, Route } from 'react-router-dom';
import AdminApp from './src/admin/AdminApp';

export default function App() {
  const { user } = useUserStore();

  return (
    <Routes>
      <Route path="/admin/*" element={<AdminApp />} />
      <Route
        path="/*"
        element={
          <div className="bg-brand-dark min-h-screen font-sans text-brand-light flex items-center justify-center">
            <div className="w-full max-w-md h-[800px] max-h-screen bg-brand-surface rounded-2xl shadow-2xl shadow-accent-10 overflow-hidden flex flex-col relative">
              <Notification />
              {!user ? <AuthScreen /> : user.role === UserRole.PASSENGER ? <PassengerApp /> : <DriverApp />}
            </div>
          </div>
        }
      />
    </Routes>
  );
}