import * as React from 'react';
import { Sidebar } from './Sidebar';
import { NoteList } from './NoteList';
import { NoteEditor } from './NoteEditor';
import { useStore } from '../store/useStore';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';

export const Layout = () => {
  const { currentNote } = useStore();

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50 dark:bg-slate-950">
      {/* Desktop Sidebar */}
      <div className="hidden lg:block">
        <Sidebar />
      </div>

      {/* Note List */}
      <div className={cn(
        "w-full md:w-80 lg:w-96 flex-shrink-0",
        currentNote ? "hidden md:block" : "block"
      )}>
        <NoteList />
      </div>

      {/* Editor */}
      <div className={cn(
        "flex-1",
        currentNote ? "block" : "hidden md:block"
      )}>
        <NoteEditor />
      </div>
    </div>
  );
};
