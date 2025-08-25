
'use client';

import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Copy, Share2, Star, Mic, ImageIcon } from 'lucide-react';
import type { Excuse } from '@/lib/types';
import Image from 'next/image';
import { Skeleton } from './ui/skeleton';
import { useState } from 'react';
import { generateAudio } from '@/ai/flows/generate-audio';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { generateExcuse } from '@/ai/flows/generate-excuse';


interface ExcuseCardProps {
  excuseData: Excuse;
  onToggleFavorite: (id: string) => void;
  isFavorite: boolean;
}

export function ExcuseCard({ excuseData, onToggleFavorite, isFavorite }: ExcuseCardProps) {
  const { toast } = useToast();
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);
  const [isGeneratingAudio, setIsGeneratingAudio] = useState(false);
  const [imageUrl, setImageUrl] = useState(excuseData.imageUrl);
  const [audioUrl, setAudioUrl] = useState(excuseData.audioUrl);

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
    if (audioUrl) return;
    setIsGeneratingAudio(true);
    try {
      const result = await generateAudio(excuseData.excuse);
      setAudioUrl(result.audioUrl);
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
  
  const handleGenerateImage = async () => {
    setIsGeneratingImage(true);
    setImageUrl(undefined); // Clear current image to show skeleton
    try {
      // We can reuse the generateExcuse flow to regenerate an image.
      const result = await generateExcuse({
        situation: excuseData.situation,
        tone: excuseData.tone,
        category: excuseData.category,
        length: excuseData.length,
        imageStyle: excuseData.imageStyle || 'Cartoon', // Fallback to a default style
      });
      if (result.imageUrl) {
        setImageUrl(result.imageUrl);
        toast({
          title: 'Image regenerated!',
          description: 'A new visual masterpiece has been crafted.',
        });
      } else {
        throw new Error('Image generation failed to return a URL.');
      }
    } catch (error) {
      console.error(error);
      toast({
        variant: 'destructive',
        title: 'Image generation failed',
        description: 'There was a problem creating a new image. Please try again.',
      });
      // Restore original image if it existed
      setImageUrl(excuseData.imageUrl);
    } finally {
      setIsGeneratingImage(false);
    }
  }

  return (
    <Card className="w-full animate-fade-in-up bg-card border-border overflow-hidden flex flex-col">
      {isGeneratingImage && (
         <div className="aspect-video relative">
            <Skeleton className="h-full w-full" />
         </div>
      )}
      {!isGeneratingImage && imageUrl && (
        <div className="aspect-video relative">
            <Image 
                src={imageUrl} 
                alt="Excuse illustration" 
                fill
                className="object-cover"
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            />
        </div>
      )}
      <CardContent className="p-6 flex-1">
        <blockquote className="text-lg font-medium text-foreground/90 leading-relaxed text-balance">“{excuseData.excuse}”</blockquote>
        {isGeneratingAudio && (
          <div className='mt-4'>
            <Skeleton className="h-10 w-full" />
          </div>
        )}
        {audioUrl && (
          <audio controls className="w-full mt-4">
            <source src={audioUrl} type="audio/wav" />
            Your browser does not support the audio element.
          </audio>
        )}
      </CardContent>
      <CardFooter className="flex justify-end space-x-1 border-t p-2">
         <TooltipProvider delayDuration={200}>
          <Tooltip>
            <TooltipTrigger asChild><Button variant="ghost" size="icon" onClick={handleCopy}><Copy className="h-4 w-4" /></Button></TooltipTrigger>
            <TooltipContent><p>Copy</p></TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger asChild><Button variant="ghost" size="icon" onClick={() => onToggleFavorite(excuseData.id)}><Star className={`h-4 w-4 transition-colors ${isFavorite ? 'text-accent fill-accent' : 'text-muted-foreground'}`} /></Button></TooltipTrigger>
            <TooltipContent><p>{isFavorite ? 'Unfavorite' : 'Favorite'}</p></TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger asChild><Button variant="ghost" size="icon" onClick={handleShare}><Share2 className="h-4 w-4" /></Button></TooltipTrigger>
            <TooltipContent><p>Share</p></TooltipContent>
          </Tooltip>
           <Tooltip>
            <TooltipTrigger asChild><Button variant="ghost" size="icon" onClick={handleGenerateAudio} disabled={isGeneratingAudio || !!audioUrl}><Mic className="h-4 w-4" /></Button></TooltipTrigger>
            <TooltipContent><p>Generate Audio</p></TooltipContent>
          </Tooltip>
           <Tooltip>
            <TooltipTrigger asChild><Button variant="ghost" size="icon" onClick={handleGenerateImage} disabled={isGeneratingImage}><ImageIcon className="h-4 w-4" /></Button></TooltipTrigger>
            <TooltipContent><p>Regenerate Image</p></TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </CardFooter>
    </Card>
  );
}
