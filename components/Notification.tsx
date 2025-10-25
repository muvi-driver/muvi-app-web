import React from 'react';
import { useNotificationStore } from '../../store/notificationStore';
import { CheckCircle, XCircle, Info, X } from 'lucide-react';
import { NotificationType } from '../../types';

const notificationStyles: { [key in NotificationType]: { icon: React.ReactNode; bg: string } } = {
  success: {
    icon: <CheckCircle className="text-green-300" />,
    bg: 'bg-green-900/80 border-green-700',
  },
  error: {
    icon: <XCircle className="text-red-300" />,
    bg: 'bg-red-900/80 border-red-700',
  },
  info: {
    icon: <Info className="text-blue-300" />,
    bg: 'bg-blue-900/80 border-blue-700',
  },
};

const Notification = () => {
  const { notifications, removeNotification } = useNotificationStore();

  if (notifications.length === 0) {
    return null;
  }

  return (
    <div className="absolute top-4 left-1/2 -translate-x-1/2 w-full max-w-sm px-4 z-50 space-y-2">
      {notifications.map(notification => (
        <div
          key={notification.id}
          className={`flex items-center p-3 rounded-xl border backdrop-blur-sm text-brand-light text-sm shadow-lg ${notificationStyles[notification.type].bg}`}
        >
          <div className="flex-shrink-0">{notificationStyles[notification.type].icon}</div>
          <p className="flex-1 mx-3">{notification.message}</p>
          <button onClick={() => removeNotification(notification.id)} className="flex-shrink-0">
            <X size={18} className="text-brand-secondary" />
          </button>
        </div>
      ))}
    </div>
  );
};

export default Notification;