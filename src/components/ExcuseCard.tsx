
'use client';

import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Copy, Share2, Star } from 'lucide-react';
import type { Excuse } from '@/lib/types';
import Image from 'next/image';

interface ExcuseCardProps {
  excuseData: Excuse;
  onToggleFavorite: (id: string) => void;
}

export function ExcuseCard({ excuseData, onToggleFavorite }: ExcuseCardProps) {
  const { toast } = useToast();

  const handleCopy = () => {
    navigator.clipboard.writeText(excuseData.excuse);
    toast({
      title: 'Copied to clipboard!',
      description: 'The excuse is now ready to be pasted.',
    });
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'An excuse from One Thousand And One Excuses',
          text: excuseData.excuse,
        });
      } catch (error) {
        console.error('Error sharing:', error);
      }
    } else {
       handleCopy();
       toast({
        title: 'Share not supported',
        description: "Your browser doesn't support the Web Share API. The excuse has been copied to your clipboard instead.",
      });
    }
  };

  return (
    <Card className="w-full animate-fade-in-up bg-card border-border overflow-hidden">
      {excuseData.imageUrl && (
        <div className="aspect-video relative">
            <Image 
                src={excuseData.imageUrl} 
                alt="Excuse illustration" 
                fill
                className="object-cover"
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            />
        </div>
      )}
      <CardContent className="p-6">
        <blockquote className="text-lg font-medium text-foreground/90">“{excuseData.excuse}”</blockquote>
      </CardContent>
      <CardFooter className="flex justify-end space-x-1 bg-secondary p-2">
        <Button variant="ghost" size="icon" onClick={handleCopy} aria-label="Copy excuse">
          <Copy className="h-4 w-4" />
        </Button>
        <Button variant="ghost" size="icon" onClick={() => onToggleFavorite(excuseData.id)} aria-label="Toggle favorite">
          <Star className={`h-4 w-4 transition-colors ${excuseData.isFavorite ? 'text-accent fill-accent' : 'text-muted-foreground'}`} />
        </Button>
        <Button variant="ghost" size="icon" onClick={handleShare} aria-label="Share excuse">
          <Share2 className="h-4 w-4" />
        </Button>
      </CardFooter>
    </Card>
  );
}
