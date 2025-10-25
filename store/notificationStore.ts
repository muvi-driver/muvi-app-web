import { create } from 'zustand';
import { Notification, NotificationType } from '../types';

interface NotificationState {
  notifications: Notification[];
  addNotification: (message: string, type?: NotificationType) => void;
  removeNotification: (id: number) => void;
}

let id = 0;

export const useNotificationStore = create<NotificationState>((set, get) => ({
  notifications: [],
  addNotification: (message, type = 'info') => {
    const newId = id++;
    set(state => ({
      notifications: [...state.notifications, { id: newId, message, type }],
    }));
    setTimeout(() => {
      get().removeNotification(newId);
    }, 5000); // Auto-dismiss after 5 seconds
  },
  removeNotification: (idToRemove) => {
    set(state => ({
      notifications: state.notifications.filter(n => n.id !== idToRemove),
    }));
  },
}));