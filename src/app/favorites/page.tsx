
'use client';

import { useLocalStorage } from '@/hooks/useLocalStorage';
import type { Excuse } from '@/lib/types';
import { ExcuseCard } from '@/components/ExcuseCard';

export default function FavoritesPage() {
  const [excuses, setExcuses] = useLocalStorage<Excuse[]>('excuses', []);

  const updateExcuse = (id: string, updates: Partial<Excuse>) => {
    setExcuses(prev => prev.map(e => (e.id === id ? { ...e, ...updates } : e)));
  };

  const handleToggleFavorite = (id: string) => {
    const excuse = excuses.find(e => e.id === id);
    if(excuse){
        updateExcuse(id, { isFavorite: !excuse.isFavorite });
    }
  };
  
  const favoriteExcuses = excuses.filter(e => e.isFavorite).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  return (
    <div className="container mx-auto max-w-5xl py-8 md:py-12">
      <h1 className="text-3xl md:text-4xl font-bold mb-10">Favorite Excuses</h1>
      
      {favoriteExcuses.length > 0 ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {favoriteExcuses.map((excuse) => (
            <ExcuseCard key={excuse.id} excuseData={excuse} onToggleFavorite={handleToggleFavorite} onUpdateExcuse={updateExcuse} />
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
