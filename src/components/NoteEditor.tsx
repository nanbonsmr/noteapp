import * as React from 'react';
import { useStore } from '../store/useStore';
import { Note } from '../types';
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import { 
  Save, 
  Trash2, 
  Pin, 
  Star, 
  Archive, 
  Sparkles, 
  Maximize2, 
  Minimize2, 
  ArrowLeft,
  Share2,
  Tag as TagIcon,
  X
} from 'lucide-react';
import { db, doc, updateDoc, deleteDoc, serverTimestamp } from '../firebase';
import { toast } from 'sonner';
import ReactMarkdown from 'react-markdown';
import { summarizeNote, improveNote } from '../services/gemini';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';

export const NoteEditor = () => {
  const { currentNote, setCurrentNote } = useStore();
  const [title, setTitle] = React.useState('');
  const [content, setContent] = React.useState('');
  const [isEditing, setIsEditing] = React.useState(false);
  const [isAILoading, setIsAILoading] = React.useState(false);
  const [tagInput, setTagInput] = React.useState('');

  React.useEffect(() => {
    if (currentNote) {
      setTitle(currentNote.title);
      setContent(currentNote.content);
      setIsEditing(false);
    }
  }, [currentNote]);

  const handleSave = async () => {
    if (!currentNote) return;
    
    try {
      await updateDoc(doc(db, 'notes', currentNote.id), {
        title,
        content,
        updatedAt: serverTimestamp(),
      });
      toast.success('Note saved');
    } catch (error) {
      console.error('Error saving note:', error);
      toast.error('Failed to save note');
    }
  };

  const handleDelete = async () => {
    if (!currentNote) return;
    if (!confirm('Are you sure you want to delete this note?')) return;
    
    try {
      await deleteDoc(doc(db, 'notes', currentNote.id));
      setCurrentNote(null);
      toast.success('Note deleted');
    } catch (error) {
      console.error('Error deleting note:', error);
      toast.error('Failed to delete note');
    }
  };

  const togglePin = async () => {
    if (!currentNote) return;
    try {
      await updateDoc(doc(db, 'notes', currentNote.id), {
        isPinned: !currentNote.isPinned,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      toast.error('Failed to update note');
    }
  };

  const toggleFavorite = async () => {
    if (!currentNote) return;
    try {
      await updateDoc(doc(db, 'notes', currentNote.id), {
        isFavorite: !currentNote.isFavorite,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      toast.error('Failed to update note');
    }
  };

  const handleSummarize = async () => {
    if (!content) return;
    setIsAILoading(true);
    try {
      const summary = await summarizeNote(content);
      await updateDoc(doc(db, 'notes', currentNote!.id), {
        summary,
        updatedAt: serverTimestamp(),
      });
      toast.success('AI Summary generated');
    } catch (error) {
      toast.error('AI failed to summarize');
    } finally {
      setIsAILoading(false);
    }
  };

  const handleImprove = async () => {
    if (!content) return;
    setIsAILoading(true);
    try {
      const improved = await improveNote(content);
      setContent(improved);
      toast.success('Note improved by AI');
    } catch (error) {
      toast.error('AI failed to improve note');
    } finally {
      setIsAILoading(false);
    }
  };

  const addTag = async (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && tagInput.trim() && currentNote) {
      const newTags = [...currentNote.tags, tagInput.trim()];
      try {
        await updateDoc(doc(db, 'notes', currentNote.id), {
          tags: newTags,
          updatedAt: serverTimestamp(),
        });
        setTagInput('');
      } catch (error) {
        toast.error('Failed to add tag');
      }
    }
  };

  const removeTag = async (tagToRemove: string) => {
    if (!currentNote) return;
    const newTags = currentNote.tags.filter(t => t !== tagToRemove);
    try {
      await updateDoc(doc(db, 'notes', currentNote.id), {
        tags: newTags,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      toast.error('Failed to remove tag');
    }
  };

  if (!currentNote) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-slate-400 bg-white dark:bg-slate-900">
        <div className="h-24 w-24 rounded-full bg-slate-50 dark:bg-slate-800 flex items-center justify-center mb-6">
          <Sparkles size={48} className="opacity-20" />
        </div>
        <h3 className="text-xl font-semibold text-slate-600 dark:text-slate-300">Select a note to view</h3>
        <p className="mt-2">Or create a new one to get started</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-white dark:bg-slate-900">
      {/* Toolbar */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800 glass sticky top-0 z-10">
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" onClick={() => setCurrentNote(null)} className="md:hidden">
            <ArrowLeft size={20} />
          </Button>
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="icon" onClick={togglePin} className={currentNote.isPinned ? 'text-indigo-500' : ''}>
              <Pin size={20} className={currentNote.isPinned ? 'fill-indigo-500' : ''} />
            </Button>
            <Button variant="ghost" size="icon" onClick={toggleFavorite} className={currentNote.isFavorite ? 'text-amber-500' : ''}>
              <Star size={20} className={currentNote.isFavorite ? 'fill-amber-500' : ''} />
            </Button>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button 
            variant="secondary" 
            size="sm" 
            onClick={handleImprove} 
            isLoading={isAILoading}
            className="hidden sm:flex"
          >
            <Sparkles size={16} className="mr-2 text-indigo-500" />
            AI Improve
          </Button>
          <Button variant="ghost" size="icon" onClick={handleSave}>
            <Save size={20} />
          </Button>
          <Button variant="ghost" size="icon" onClick={handleDelete} className="text-rose-500 hover:text-rose-600">
            <Trash2 size={20} />
          </Button>
        </div>
      </div>

      {/* Editor Area */}
      <div className="flex-1 overflow-y-auto p-6 md:p-12 max-w-4xl mx-auto w-full">
        <div className="space-y-6">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Note Title"
            className="w-full text-4xl font-bold bg-transparent border-none focus:outline-none placeholder:text-slate-200 dark:placeholder:text-slate-800"
          />

          {/* Tags */}
          <div className="flex flex-wrap gap-2 items-center">
            <TagIcon size={16} className="text-slate-400" />
            {currentNote.tags.map(tag => (
              <span key={tag} className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-xs font-medium">
                {tag}
                <button onClick={() => removeTag(tag)} className="hover:text-rose-500">
                  <X size={12} />
                </button>
              </span>
            ))}
            <input
              type="text"
              placeholder="Add tag..."
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={addTag}
              className="bg-transparent border-none text-xs focus:outline-none w-24"
            />
          </div>

          {/* AI Summary */}
          <AnimatePresence>
            {currentNote.summary && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="p-4 rounded-xl bg-indigo-50/50 dark:bg-indigo-500/5 border border-indigo-100 dark:border-indigo-500/20"
              >
                <div className="flex items-center gap-2 mb-1 text-indigo-600 dark:text-indigo-400 text-xs font-bold uppercase tracking-wider">
                  <Sparkles size={12} />
                  AI Summary
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-300 italic">
                  "{currentNote.summary}"
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="relative group">
            {!isEditing ? (
              <div 
                onClick={() => setIsEditing(true)}
                className="prose prose-slate dark:prose-invert max-w-none min-h-[400px] cursor-text"
              >
                {content ? (
                  <ReactMarkdown>{content}</ReactMarkdown>
                ) : (
                  <p className="text-slate-300 dark:text-slate-700 italic">Start typing your thoughts...</p>
                )}
              </div>
            ) : (
              <textarea
                autoFocus
                value={content}
                onChange={(e) => setContent(e.target.value)}
                onBlur={() => setIsEditing(false)}
                placeholder="Write something brilliant..."
                className="w-full min-h-[500px] bg-transparent border-none focus:outline-none resize-none text-lg leading-relaxed font-sans"
              />
            )}
          </div>
        </div>
      </div>

      {/* Mobile AI Bar */}
      <div className="sm:hidden p-4 border-t border-slate-100 dark:border-slate-800 glass">
        <Button 
          variant="primary" 
          className="w-full rounded-full" 
          onClick={handleImprove}
          isLoading={isAILoading}
        >
          <Sparkles size={18} className="mr-2" />
          Improve with AI
        </Button>
      </div>
    </div>
  );
};
