import * as React from 'react';
import { useStore } from '../store/useStore';
import { Note } from '../types';
import { Card } from './ui/Card';
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import { Search, Plus, Pin, Star, Archive, MoreVertical, Clock, Tag, GripVertical, FileText, Users, Target, Book, CheckSquare, ChevronDown } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { motion, AnimatePresence, Reorder } from 'motion/react';
import { db, collection, setDoc, doc, serverTimestamp, updateDoc, writeBatch } from '../firebase';
import { toast } from 'sonner';
import { cn } from '../lib/utils';
import { NOTE_TEMPLATES, NoteTemplate } from '../constants/templates';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';

const TemplateIcon = ({ icon, size = 16 }: { icon: string, size?: number }) => {
  switch (icon) {
    case 'FileText': return <FileText size={size} />;
    case 'Users': return <Users size={size} />;
    case 'Target': return <Target size={size} />;
    case 'Book': return <Book size={size} />;
    case 'CheckSquare': return <CheckSquare size={size} />;
    default: return <FileText size={size} />;
  }
};

export const NoteList = () => {
  const { notes, user, setCurrentNote, currentNote } = useStore();
  const [searchQuery, setSearchQuery] = React.useState('');
  const [localNotes, setLocalNotes] = React.useState<Note[]>([]);

  // Sync local notes with store notes when they change
  React.useEffect(() => {
    const getMillis = (timestamp: any) => {
      if (!timestamp) return Date.now();
      if (typeof timestamp.toMillis === 'function') return timestamp.toMillis();
      return Date.now();
    };

    const filtered = notes.filter(note => 
      note.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      note.content.toLowerCase().includes(searchQuery.toLowerCase())
    ).sort((a, b) => {
      // Prioritize order if it exists
      if (a.order !== undefined && b.order !== undefined) {
        return a.order - b.order;
      }
      // Fallback to pinned and updatedAt
      if (a.isPinned && !b.isPinned) return -1;
      if (!a.isPinned && b.isPinned) return 1;
      return getMillis(b.updatedAt) - getMillis(a.updatedAt);
    });
    setLocalNotes(filtered);
  }, [notes, searchQuery]);

  const handleReorder = async (newOrder: Note[]) => {
    setLocalNotes(newOrder);
    
    // Update Firestore with new order
    // We use a batch to update multiple documents at once
    const batch = writeBatch(db);
    newOrder.forEach((note, index) => {
      const noteRef = doc(db, 'notes', note.id);
      batch.update(noteRef, { 
        order: index,
        updatedAt: serverTimestamp() 
      });
    });
    
    try {
      await batch.commit();
    } catch (error) {
      console.error('Error updating note order:', error);
      toast.error('Failed to save new order');
    }
  };

  const createNewNote = async (template: NoteTemplate = NOTE_TEMPLATES[0]) => {
    if (!user) return;
    const newNoteId = doc(collection(db, 'notes')).id;
    const newNote = {
      id: newNoteId,
      title: template.defaultTitle,
      content: template.defaultContent,
      authorUid: user.uid,
      tags: template.defaultTags,
      isPinned: false,
      isArchived: false,
      isFavorite: false,
      order: localNotes.length, // Add at the end
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    
    try {
      await setDoc(doc(db, 'notes', newNoteId), newNote);
      toast.success(`New ${template.name.toLowerCase()} created`);
    } catch (error) {
      console.error('Error creating note:', error);
      toast.error('Failed to create note');
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 dark:bg-slate-950 border-r border-slate-200 dark:border-slate-800">
      <div className="p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold tracking-tight">My Notes</h2>
          
          <DropdownMenu.Root>
            <DropdownMenu.Trigger asChild>
              <Button size="icon" variant="primary" className="rounded-full h-10 w-10 shadow-lg shadow-indigo-500/20">
                <Plus size={24} />
              </Button>
            </DropdownMenu.Trigger>

            <DropdownMenu.Portal>
              <DropdownMenu.Content 
                className="z-50 min-w-[200px] bg-white dark:bg-slate-900 rounded-xl p-2 shadow-2xl border border-slate-100 dark:border-slate-800 animate-in fade-in zoom-in-95 duration-200"
                sideOffset={8}
                align="end"
              >
                <div className="px-3 py-2 text-xs font-bold text-slate-400 uppercase tracking-wider">
                  Select a Template
                </div>
                {NOTE_TEMPLATES.map((template) => (
                  <DropdownMenu.Item
                    key={template.id}
                    className="flex items-center gap-3 px-3 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 rounded-lg cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800 focus:bg-slate-50 dark:focus:bg-slate-800 focus:outline-none transition-colors"
                    onClick={() => createNewNote(template)}
                  >
                    <div className="h-8 w-8 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-indigo-500">
                      <TemplateIcon icon={template.icon} />
                    </div>
                    {template.name}
                  </DropdownMenu.Item>
                ))}
              </DropdownMenu.Content>
            </DropdownMenu.Portal>
          </DropdownMenu.Root>
        </div>
        
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <Input 
            placeholder="Search notes..." 
            className="pl-10 bg-white dark:bg-slate-900 border-none shadow-sm"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 pb-20">
        <AnimatePresence mode="popLayout">
          {localNotes.length === 0 ? (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center justify-center py-20 text-slate-400"
            >
              <Search size={48} className="mb-4 opacity-20" />
              <p>No notes found</p>
            </motion.div>
          ) : (
            <Reorder.Group 
              axis="y" 
              values={localNotes} 
              onReorder={handleReorder}
              className="space-y-3"
            >
              {localNotes.map((note) => (
                <Reorder.Item
                  key={note.id}
                  value={note}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.2 }}
                >
                  <Card 
                    isHoverable 
                    onClick={() => setCurrentNote(note)}
                    className={cn(
                      "group relative p-4 border-l-4 transition-all",
                      currentNote?.id === note.id 
                        ? "border-l-indigo-500 bg-indigo-50/50 dark:bg-indigo-500/10" 
                        : "border-l-transparent"
                    )}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <div className="flex items-center gap-2 flex-1 min-w-0">
                        <GripVertical size={16} className="text-slate-300 cursor-grab active:cursor-grabbing" />
                        <h3 className="font-semibold text-slate-900 dark:text-slate-100 truncate pr-6">
                          {note.title || 'Untitled Note'}
                        </h3>
                      </div>
                      <div className="flex items-center gap-1">
                        {note.isPinned && <Pin size={14} className="text-indigo-500 fill-indigo-500" />}
                        {note.isFavorite && <Star size={14} className="text-amber-500 fill-amber-500" />}
                      </div>
                    </div>
                    
                    <p className="text-sm text-slate-500 dark:text-slate-400 line-clamp-2 mb-3">
                      {note.content || 'No content yet...'}
                    </p>
                    
                      <div className="flex items-center justify-between text-[10px] text-slate-400 font-medium uppercase tracking-wider">
                        <div className="flex items-center gap-2">
                          <Clock size={10} />
                          {formatDistanceToNow(
                            note.updatedAt && typeof note.updatedAt.toMillis === 'function' 
                              ? note.updatedAt.toMillis() 
                              : Date.now(), 
                            { addSuffix: true }
                          )}
                        </div>
                        {note.tags.length > 0 && (
                        <div className="flex items-center gap-1">
                          <Tag size={10} />
                          {note.tags[0]}
                          {note.tags.length > 1 && `+${note.tags.length - 1}`}
                        </div>
                      )}
                    </div>
                  </Card>
                </Reorder.Item>
              ))}
            </Reorder.Group>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
