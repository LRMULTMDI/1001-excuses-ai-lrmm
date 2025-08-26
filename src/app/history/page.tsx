
'use client';

import { useLocalStorage } from '@/hooks/useLocalStorage';
import type { Excuse } from '@/lib/types';
import { ExcuseCard } from '@/components/ExcuseCard';
import { Button } from '@/components/ui/button';
import { Trash2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function HistoryPage() {
  const [localExcuses, setLocalExcuses] = useLocalStorage<Excuse[]>('excuses', []);
  const { toast } = useToast();

  const handleToggleFavorite = async (id: string) => {
    setLocalExcuses(prev => prev.map(e => (e.id === id ? { ...e, isFavorite: !e.isFavorite } : e)));
  };
  
  const handleClearHistory = () => {
    setLocalExcuses([]);
    toast({ title: 'Local history cleared.' });
  }

  const excusesToShow = localExcuses;
  const showClearButton = localExcuses.length > 0;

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
              isFavorite={excuse.isFavorite || false}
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
