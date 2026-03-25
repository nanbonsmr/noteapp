/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import * as React from 'react';
import { auth, db, onAuthStateChanged, onSnapshot, collection, query, where, doc, getDoc } from './firebase';
import { useStore } from './store/useStore';
import { Auth } from './components/Auth';
import { Layout } from './components/Layout';
import { Toaster } from 'sonner';
import { PWAInstallPrompt } from './components/PWAInstallPrompt';
import { Note, UserProfile } from './types';
import { Sparkles } from 'lucide-react';

export default function App() {
  const { user, setUser, setNotes, setIsLoading, isAuthReady, setIsAuthReady } = useStore();

  React.useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        // Fetch user profile from Firestore
        const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
        if (userDoc.exists()) {
          setUser({ uid: userDoc.id, ...userDoc.data() } as any);
        } else {
          // Fallback if doc doesn't exist yet
          setUser({
            uid: firebaseUser.uid,
            email: firebaseUser.email!,
            displayName: firebaseUser.displayName,
            photoURL: firebaseUser.photoURL,
          } as any);
        }
      } else {
        setUser(null);
      }
      setIsAuthReady(true);
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, []);

  React.useEffect(() => {
    if (!user) {
      setNotes([]);
      return;
    }

    const q = query(collection(db, 'notes'), where('authorUid', '==', user.uid));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const notesData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as any));
      setNotes(notesData);
    }, (error) => {
      console.error("Firestore error:", error);
    });

    return () => unsubscribe();
  }, [user]);

  if (!isAuthReady) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="flex flex-col items-center">
          <div className="h-16 w-16 rounded-2xl bg-indigo-600 flex items-center justify-center text-white shadow-xl shadow-indigo-500/30 animate-pulse mb-4">
            <Sparkles size={32} />
          </div>
          <p className="text-slate-500 font-medium animate-pulse">Illuminating your space...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      {user ? <Layout /> : <Auth />}
      <PWAInstallPrompt />
      <Toaster position="top-center" richColors />
    </>
  );
}
