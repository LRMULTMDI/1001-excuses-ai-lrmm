
'use client';

import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Copy, Share2, Star, Mic, Image as ImageIcon } from 'lucide-react';
import type { Excuse } from '@/lib/types';
import Image from 'next/image';
import { Skeleton } from './ui/skeleton';
import { useState } from 'react';
import { generateAudio } from '@/ai/flows/generate-audio';

interface ExcuseCardProps {
  excuseData: Excuse;
  onToggleFavorite: (id: string) => void;
  onUpdateExcuse: (id: string, updates: Partial<Excuse>) => void;
}

export function ExcuseCard({ excuseData, onToggleFavorite, onUpdateExcuse }: ExcuseCardProps) {
  const { toast } = useToast();
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);
  const [isGeneratingAudio, setIsGeneratingAudio] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(excuseData.excuse);
    toast({
      title: 'Copied to clipboard!',
      description: 'The excuse is now ready to be pasted.',
    });
  };

  const handleShare = async () => {
    const shareData = {
        title: 'An excuse from One Thousand And One Excuses',
        text: excuseData.excuse,
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch (error) {
        console.error('Error sharing:', error);
        // Fallback to copy if sharing is cancelled or fails
        handleCopy();
        toast({
          title: 'Sharing failed',
          description: "Couldn't share the excuse, so it was copied to your clipboard instead.",
        });
      }
    } else {
       handleCopy();
       toast({
        title: 'Share not supported',
        description: "Your browser doesn't support the Web Share API. The excuse has been copied to your clipboard instead.",
      });
    }
  };

  const handleGenerateAudio = async () => {
    if (excuseData.audioUrl) return;
    setIsGeneratingAudio(true);
    try {
      const result = await generateAudio(excuseData.excuse);
      onUpdateExcuse(excuseData.id, { audioUrl: result.audioUrl });
    } catch(e) {
      console.error(e);
      toast({
          variant: 'destructive',
          title: 'Oh no! Something went wrong.',
          description: 'There was a problem with generating your audio. Please try again.',
        });
    } finally {
      setIsGeneratingAudio(false);
    }
  }

  return (
    <Card className="w-full animate-fade-in-up bg-card border-border overflow-hidden">
      {isGeneratingImage && (
         <div className="aspect-video relative">
            <Skeleton className="h-full w-full" />
         </div>
      )}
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
        {isGeneratingAudio && (
          <div className='mt-4'>
            <Skeleton className="h-10 w-full" />
          </div>
        )}
        {excuseData.audioUrl && (
          <audio controls className="w-full mt-4">
            <source src={excuseData.audioUrl} type="audio/wav" />
            Your browser does not support the audio element.
          </audio>
        )}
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
        <Button variant="ghost" size="icon" onClick={handleGenerateAudio} aria-label="Generate audio" disabled={isGeneratingAudio || !!excuseData.audioUrl}>
          <Mic className="h-4 w-4" />
        </Button>
        <Button variant="ghost" size="icon" onClick={() => {}} aria-label="Generate image" disabled={isGeneratingImage || !!excuseData.imageUrl}>
          <ImageIcon className="h-4 w-4" />
        </Button>
      </CardFooter>
    </Card>
  );
}
