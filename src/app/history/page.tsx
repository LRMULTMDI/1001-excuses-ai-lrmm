
'use client';

import { useLocalStorage } from '@/hooks/useLocalStorage';
import type { Excuse } from '@/lib/types';
import { ExcuseCard } from '@/components/ExcuseCard';
import { Button } from '@/components/ui/button';
import { Trash2 } from 'lucide-react';

export default function HistoryPage() {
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
  
  const handleClearHistory = () => {
    setExcuses([]);
  }

  const sortedExcuses = [...excuses].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  return (
    <div className="container mx-auto max-w-3xl py-8 md:py-12">
      <div className="flex justify-between items-center mb-10">
        <h1 className="text-3xl md:text-4xl font-bold">Your Excuse History</h1>
        {excuses.length > 0 && (
          <Button variant="outline" onClick={handleClearHistory}>
            <Trash2 className="mr-2 h-4 w-4" />
            Clear All
          </Button>
        )}
      </div>

      {sortedExcuses.length > 0 ? (
        <div className="grid gap-6 md:grid-cols-2">
          {sortedExcuses.map((excuse) => (
            <ExcuseCard key={excuse.id} excuseData={excuse} onToggleFavorite={handleToggleFavorite} onUpdateExcuse={updateExcuse} />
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
