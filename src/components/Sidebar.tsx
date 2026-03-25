import * as React from 'react';
import { useStore } from '../store/useStore';
import { Button } from './ui/Button';
import { 
  Home, 
  Star, 
  Archive, 
  Trash2, 
  Settings, 
  LogOut, 
  Folder as FolderIcon,
  ChevronRight,
  Plus,
  Sparkles
} from 'lucide-react';
import { auth, signOut, db, collection, onSnapshot, query, where, doc, setDoc, serverTimestamp } from '../firebase';
import { toast } from 'sonner';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';

export const Sidebar = () => {
  const { user, folders, setFolders } = useStore();
  
  React.useEffect(() => {
    if (!user) return;
    
    const q = query(collection(db, 'folders'), where('authorUid', '==', user.uid));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const foldersData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as any));
      setFolders(foldersData);
    });
    
    return () => unsubscribe();
  }, [user]);

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      toast.success('Signed out successfully');
    } catch (error) {
      toast.error('Failed to sign out');
    }
  };

  const createFolder = async () => {
    if (!user) return;
    const name = prompt('Enter folder name:');
    if (!name) return;
    
    const folderId = doc(collection(db, 'folders')).id;
    try {
      await setDoc(doc(db, 'folders', folderId), {
        id: folderId,
        name,
        authorUid: user.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      toast.success('Folder created');
    } catch (error) {
      toast.error('Failed to create folder');
    }
  };

  return (
    <div className="flex flex-col h-full w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 p-4">
      <div className="flex items-center gap-3 mb-8 px-2">
        <div className="h-10 w-10 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-lg shadow-indigo-500/20">
          <Sparkles size={24} />
        </div>
        <span className="text-xl font-bold tracking-tight">Lumina</span>
      </div>

      <div className="space-y-1 mb-8">
        <SidebarItem icon={<Home size={20} />} label="All Notes" active />
        <SidebarItem icon={<Star size={20} />} label="Favorites" />
        <SidebarItem icon={<Archive size={20} />} label="Archive" />
        <SidebarItem icon={<Trash2 size={20} />} label="Trash" />
      </div>

      <div className="mb-4 px-2 flex items-center justify-between">
        <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Folders</span>
        <button onClick={createFolder} className="text-slate-400 hover:text-indigo-500 transition-colors">
          <Plus size={16} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto space-y-1 mb-8">
        {folders.map(folder => (
          <SidebarItem 
            key={folder.id} 
            icon={<FolderIcon size={20} />} 
            label={folder.name} 
          />
        ))}
      </div>

      <div className="mt-auto pt-4 border-t border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-3 px-2 mb-4">
          <img 
            src={user?.photoURL || 'https://picsum.photos/seed/user/100/100'} 
            alt="User" 
            className="h-8 w-8 rounded-full border border-slate-200 dark:border-slate-700"
            referrerPolicy="no-referrer"
          />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold truncate">{user?.displayName || 'User'}</p>
            <p className="text-[10px] text-slate-400 truncate">{user?.email}</p>
          </div>
        </div>
        <Button variant="ghost" className="w-full justify-start text-rose-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/10" onClick={handleSignOut}>
          <LogOut size={20} className="mr-3" />
          Sign Out
        </Button>
      </div>
    </div>
  );
};

const SidebarItem = ({ icon, label, active = false }: { icon: React.ReactNode, label: string, active?: boolean }) => (
  <motion.button
    whileHover={{ x: 4 }}
    className={cn(
      "flex items-center w-full gap-3 px-3 py-2 rounded-xl text-sm font-medium transition-all",
      active 
        ? "bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400" 
        : "text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800"
    )}
  >
    {icon}
    <span className="flex-1 text-left">{label}</span>
    {active && <div className="h-1.5 w-1.5 rounded-full bg-indigo-500" />}
  </motion.button>
);
