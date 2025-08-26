
'use client';

import { useLocalStorage } from '@/hooks/useLocalStorage';
import type { Excuse } from '@/lib/types';
import { ExcuseCard } from '@/components/ExcuseCard';
import React, { useEffect, useState } from 'react';

export default function FavoritesPage() {
  const [localExcuses, setLocalExcuses] = useLocalStorage<Excuse[]>('excuses', []);
  const [favoriteExcuses, setFavoriteExcuses] = useState<Excuse[]>([]);
  
  useEffect(() => {
    const favorited = localExcuses.filter(e => e.isFavorite);
    setFavoriteExcuses(favorited);
  }, [localExcuses]);


  const handleToggleFavorite = async (id: string) => {
    setLocalExcuses(prev => prev.map(e => (e.id === id ? { ...e, isFavorite: !e.isFavorite } : e)));
  };
  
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
