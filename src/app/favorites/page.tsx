
'use client';

import { useLocalStorage } from '@/hooks/useLocalStorage';
import { useAuth } from '@/hooks/useAuth';
import type { Excuse } from '@/lib/types';
import { ExcuseCard } from '@/components/ExcuseCard';
import { useToast } from '@/hooks/use-toast';
import { db } from '@/lib/firebase';
import { doc, updateDoc, arrayUnion, arrayRemove } from 'firebase/firestore';
import { Loader2 } from 'lucide-react';
import React, { useEffect, useState } from 'react';

export default function FavoritesPage() {
  const [localExcuses, setLocalExcuses] = useLocalStorage<Excuse[]>('excuses', []);
  const { user, userHistory, loading, userFavorites, setUserFavorites } = useAuth();
  const { toast } = useToast();
  const [favoriteExcuses, setFavoriteExcuses] = useState<Excuse[]>([]);
  
  useEffect(() => {
    if (user) {
        const favorited = userHistory.filter(excuse => userFavorites.includes(excuse.id));
        setFavoriteExcuses(favorited);
    } else {
        const favorited = localExcuses.filter(e => e.isFavorite);
        setFavoriteExcuses(favorited);
    }
  }, [user, userHistory, userFavorites, localExcuses]);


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

  if (loading) {
     return (
       <div className="container mx-auto max-w-5xl py-8 md:py-12 flex justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }
  
  const sortedFavorites = [...favoriteExcuses].sort((a, b) => {
    if (a.createdAt && b.createdAt) {
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    }
    return 0;
  });

  return (
    <div className="container mx-auto max-w-5xl py-8 md:py-12">
      <h1 className="text-3xl md:text-4xl font-bold mb-10">Favorite Excuses</h1>
      
      {sortedFavorites.length > 0 ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {sortedFavorites.map((excuse) => (
             <ExcuseCard 
              key={excuse.id} 
              excuseData={excuse} 
              onToggleFavorite={handleToggleFavorite} 
              isFavorite={true}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-16 border-2 border-dashed rounded-lg animate-fade-in-up">
          <h2 className="text-xl font-semibold text-muted-foreground">No favorites yet.</h2>
          <p className="text-muted-foreground mt-2">Star an excuse after generating it to see it here.</p>
        </div>
      )}
    </div>
  );
}
