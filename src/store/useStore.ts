import { create } from 'zustand';
import { UserProfile, Note, Folder } from '../types';

interface AppState {
  user: UserProfile | null;
  notes: Note[];
  folders: Folder[];
  currentNote: Note | null;
  isLoading: boolean;
  isAuthReady: boolean;
  
  setUser: (user: UserProfile | null) => void;
  setNotes: (notes: Note[]) => void;
  setFolders: (folders: Folder[]) => void;
  setCurrentNote: (note: Note | null) => void;
  setIsLoading: (loading: boolean) => void;
  setIsAuthReady: (ready: boolean) => void;
}

export const useStore = create<AppState>((set) => ({
  user: null,
  notes: [],
  folders: [],
  currentNote: null,
  isLoading: true,
  isAuthReady: false,
  
  setUser: (user) => set({ user }),
  setNotes: (notes) => set({ notes }),
  setFolders: (folders) => set({ folders }),
  setCurrentNote: (note) => set({ currentNote: note }),
  setIsLoading: (isLoading) => set({ isLoading }),
  setIsAuthReady: (isAuthReady) => set({ isAuthReady }),
}));
