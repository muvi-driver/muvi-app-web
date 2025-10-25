import { create } from 'zustand';
import { User, UserRole } from '../types';

interface UserState {
  user: User | null;
  role: UserRole;
  login: (user: User) => void;
  logout: () => void;
  setRole: (role: UserRole) => void;
}

export const useUserStore = create<UserState>((set) => ({
  user: null,
  role: UserRole.PASSENGER,
  login: (user) => set({ user, role: user.role }),
  logout: () => {
    localStorage.clear();
    set({ user: null });
  },
  setRole: (role) => set({ role }),
}));