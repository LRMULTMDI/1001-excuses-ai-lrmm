
'use client';

import { useLocalStorage } from '@/hooks/useLocalStorage';
import { useAuth } from '@/hooks/useAuth';
import type { Excuse } from '@/lib/types';
import { ExcuseCard } from '@/components/ExcuseCard';
import { Button } from '@/components/ui/button';
import { Trash2, Loader2 } from 'lucide-react';
import { db } from '@/lib/firebase';
import { doc, updateDoc, arrayUnion, arrayRemove } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';

export default function HistoryPage() {
  const [localExcuses, setLocalExcuses] = useLocalStorage<Excuse[]>('excuses', []);
  const { user, userHistory, loading, userFavorites, setUserFavorites } = useAuth();
  const { toast } = useToast();

  const handleToggleFavorite = async (id: string) => {
    if (user) {
      const userRef = doc(db, 'users', user.uid);
      const isFavorite = userFavorites.includes(id);
      try {
        await updateDoc(userRef, {
          favorites: isFavorite ? arrayRemove(id) : arrayUnion(id)
        });
        setUserFavorites(prev => isFavorite ? prev.filter(favId => favId !== id) : [...prev, id]);
      } catch (error) {
         console.error("Error updating favorites: ", error);
         toast({ variant: 'destructive', title: 'Could not update favorites.' });
      }
    } else {
      setLocalExcuses(prev => prev.map(e => (e.id === id ? { ...e, isFavorite: !e.isFavorite } : e)));
    }
  };
  
  const handleClearHistory = () => {
    // In a real app, you'd add logic here to delete from Firestore.
    // For now, this will only clear local storage history.
    setLocalExcuses([]);
    toast({ title: 'Local history cleared.' });
  }

  const excusesToShow = user ? userHistory : localExcuses;
  const showClearButton = !user && localExcuses.length > 0;

  if (loading) {
     return (
       <div className="container mx-auto max-w-5xl py-8 md:py-12 flex justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-5xl py-8 md:py-12">
      <div className="flex justify-between items-center mb-10">
        <h1 className="text-3xl md:text-4xl font-bold">Your Excuse History</h1>
        {showClearButton && (
          <Button variant="outline" onClick={handleClearHistory}>
            <Trash2 className="mr-2 h-4 w-4" />
            Clear All
          </Button>
        )}
      </div>

      {excusesToShow.length > 0 ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {excusesToShow.map((excuse) => (
            <ExcuseCard 
              key={excuse.id} 
              excuseData={excuse} 
              onToggleFavorite={handleToggleFavorite} 
              isFavorite={user ? userFavorites.includes(excuse.id) : (excuse.isFavorite || false)}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-16 border-2 border-dashed rounded-lg animate-fade-in-up">
          <h2 className="text-xl font-semibold text-muted-foreground">No excuses yet!</h2>
          <p className="text-muted-foreground mt-2">Go generate some excuses and they will show up here.</p>
        </div>
      )}
    </div>
  );
}
