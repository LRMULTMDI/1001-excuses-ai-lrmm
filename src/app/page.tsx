
'use client';

import * as React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useSearchParams, useRouter } from 'next/navigation';
import { generateExcuse } from '@/ai/flows/generate-excuse';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { useAuth } from '@/hooks/useAuth';
import type { Excuse } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { ExcuseCard } from '@/components/ExcuseCard';
import { Sparkles, WandSparkles } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Terminal } from 'lucide-react';
import { db } from '@/lib/firebase';
import { collection, addDoc, serverTimestamp, doc, updateDoc, arrayUnion, arrayRemove } from 'firebase/firestore';
import { HowToGuide } from '@/components/HowToGuide';

const TONES = ['Serious', 'Humorous', 'Sarcastic', 'Over-the-Top', 'Dramatic', 'Believable'];
const CATEGORIES = ['Work', 'School', 'Social Events', 'Relationships', 'Family', 'Miscellaneous'];
const LENGTHS = ['Short & Snappy', 'Medium', 'Story Mode'];
const IMAGE_STYLES = ['Cartoon', 'Minimalist', 'Dramatic', 'Photorealistic'];


const formSchema = z.object({
  situation: z.string().min(10, 'Please describe your situation in at least 10 characters.').max(800),
  tone: z.string(),
  category: z.string(),
  length: z.string(),
  imageStyle: z.string().optional(),
});

function HomePageContent() {
  const [isLoading, setIsLoading] = React.useState(false);
  const [latestExcuse, setLatestExcuse] = React.useState<Excuse | null>(null);
  const [localExcuses, setLocalExcuses] = useLocalStorage<Excuse[]>('excuses', []);
  const { user, userFavorites, setUserFavorites, fetchUserHistory } = useAuth();
  const [apiError, setApiError] = React.useState<string | null>(null);
  const { toast } = useToast();
  const searchParams = useSearchParams();
  const router = useRouter();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      situation: '',
      tone: 'Humorous',
      category: 'Work',
      length: 'Medium',
      imageStyle: 'Cartoon',
    },
  });
  
  const addExcuseToHistory = async (excuseData: Omit<Excuse, 'id' | 'createdAt'>) => {
    if (user) {
      try {
        const docRef = await addDoc(collection(db, 'excuses'), {
          ...excuseData,
          userId: user.uid,
          createdAt: serverTimestamp(),
        });
        const newExcuse: Excuse = {
          ...excuseData,
          id: docRef.id,
          createdAt: new Date().toISOString(),
          userId: user.uid,
        };
        setLatestExcuse(newExcuse);
        fetchUserHistory(); // Refresh history from Firestore
      } catch (error) {
        console.error("Error adding document: ", error);
        toast({ variant: 'destructive', title: 'Could not save excuse to your history.' });
      }
    } else {
      const newExcuse: Excuse = {
        ...excuseData,
        id: new Date().toISOString(),
        createdAt: new Date().toISOString(),
      };
      setLatestExcuse(newExcuse);
      
      // Don't save image data to local storage to avoid quota errors
      const { imageUrl, ...localExcuseData } = newExcuse;
      setLocalExcuses(prev => [localExcuseData, ...prev.filter(e => e.id !== newExcuse.id)]);
    }
  }

  const handleError = (error: any) => {
    console.error(error);
    const errorMessage = error.message || 'An unknown error occurred.';
    if (errorMessage.includes('API_KEY_SERVICE_BLOCKED') || errorMessage.includes('403 Forbidden')) {
      setApiError('The AI service is currently unavailable. To fix this, please go to your Google Cloud project and enable the "Generative Language API".');
    } else {
      toast({
        variant: 'destructive',
        title: 'Oh no! Something went wrong.',
        description: 'There was a problem with generating your excuse. Please try again.',
      });
    }
  }

  const handleGenerateExcuse = React.useCallback(async (values: z.infer<typeof formSchema>) => {
    setIsLoading(true);
    setLatestExcuse(null);
    setApiError(null);
    try {
      const result = await generateExcuse(values);
      const excuseData: Omit<Excuse, 'id'|'createdAt'> = {
        excuse: result.excuse,
        imageUrl: result.imageUrl,
        situation: values.situation,
        tone: values.tone,
        category: values.category,
        length: values.length,
        imageStyle: values.imageStyle,
      };
      await addExcuseToHistory(excuseData);
    } catch (error) {
      handleError(error);
    } finally {
      setIsLoading(false);
    }
  }, [user, fetchUserHistory, setLocalExcuses]);

  React.useEffect(() => {
    const situationParam = searchParams.get('situation');
    if (situationParam) {
      const decodedSituation = decodeURIComponent(situationParam);
      
      const values = {
        ...form.getValues(),
        situation: decodedSituation,
      };
      form.reset(values);
      
      handleGenerateExcuse(values);

      // Clean up the URL by removing the query parameter after a short delay
      // to ensure the state has had time to process.
      setTimeout(() => {
        const newUrl = window.location.pathname;
        router.replace(newUrl, { scroll: false });
      }, 100);
    }
  }, [searchParams, router, form, handleGenerateExcuse]);


  const handleSurpriseMe = async () => {
    setIsLoading(true);
    setLatestExcuse(null);
    setApiError(null);
    try {
      const randomTone = TONES[Math.floor(Math.random() * TONES.length)];
      const randomCategory = CATEGORIES[Math.floor(Math.random() * CATEGORIES.length)];
      const randomLength = LENGTHS[Math.floor(Math.random() * LENGTHS.length)];
      const randomImageStyle = IMAGE_STYLES[Math.floor(Math.random() * IMAGE_STYLES.length)];

      const surpriseValues = {
        situation: 'A wild, unbelievable excuse for anything at all.',
        tone: randomTone,
        category: randomCategory,
        length: randomLength,
        imageStyle: randomImageStyle,
      };

      await handleGenerateExcuse(surpriseValues);
      
    } catch (error) {
      handleError(error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleFavorite = async (id: string) => {
    if (user) {
      const userRef = doc(db, 'users', user.uid);
      const isFavorite = userFavorites.includes(id);
      try {
        await updateDoc(userRef, {
          favorites: isFavorite ? arrayRemove(id) : arrayUnion(id)
        });
        setUserFavorites(prev => isFavorite ? prev.filter(favId => favId !== id) : [...prev, id]);
         if (latestExcuse && latestExcuse.id === id) {
          setLatestExcuse(prev => (prev ? { ...prev, isFavorite: !isFavorite } : null));
        }
      } catch (error) {
         console.error("Error updating favorites: ", error);
         toast({ variant: 'destructive', title: 'Could not update favorites.' });
      }
    } else {
      // Fallback to local storage for non-logged-in users
      const updatedExcuses = localExcuses.map(e => (e.id === id ? { ...e, isFavorite: !e.isFavorite } : e));
      setLocalExcuses(updatedExcuses);
       if (latestExcuse && latestExcuse.id === id) {
        setLatestExcuse(prev => (prev ? { ...prev, isFavorite: !prev.isFavorite } : null));
      }
    }
  };

  return (
    <div className="container mx-auto max-w-3xl py-8 md:py-12">
      <header className="text-center mb-10">
        <h1 className="text-4xl md:text-5xl font-bold tracking-tight bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
          One Thousand And One Excuses
        </h1>
        <p className="mt-4 text-lg text-muted-foreground">
          Your personal AI-powered excuse generator for any situation.
        </p>
      </header>
      
      {apiError && (
        <Alert variant="destructive" className="mb-8">
          <Terminal className="h-4 w-4" />
          <AlertTitle>API Error</AlertTitle>
          <AlertDescription>
            {apiError}
          </AlertDescription>
        </Alert>
      )}

      <div className="bg-card border border-border rounded-lg p-6 md:p-8 shadow-lg">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleGenerateExcuse)} className="space-y-8">
            <FormField
              control={form.control}
              name="situation"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-base font-semibold">What's the situation?</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="e.g., I missed the meeting because..."
                      className="min-h-[100px] text-base bg-secondary/30"
                      disabled={isLoading}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField control={form.control} name="tone" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tone</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value} disabled={isLoading}>
                      <FormControl>
                        <SelectTrigger><SelectValue placeholder="Select a tone" /></SelectTrigger>
                      </FormControl>
                      <SelectContent>{TONES.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
                    </Select>
                  </FormItem>
                )}
              />
              <FormField control={form.control} name="category" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Category</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value} disabled={isLoading}>
                      <FormControl>
                        <SelectTrigger><SelectValue placeholder="Select a category" /></SelectTrigger>
                      </FormControl>
                      <SelectContent>{CATEGORIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                    </Select>
                  </FormItem>
                )}
              />
              <FormField control={form.control} name="length" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Length</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value} disabled={isLoading}>
                      <FormControl>
                        <SelectTrigger><SelectValue placeholder="Select a length" /></SelectTrigger>
                      </FormControl>
                      <SelectContent>{LENGTHS.map(l => <SelectItem key={l} value={l}>{l}</SelectItem>)}</SelectContent>
                    </Select>
                  </FormItem>
                )}
              />
               <FormField control={form.control} name="imageStyle" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Image Style</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value} disabled={isLoading}>
                      <FormControl>
                        <SelectTrigger><SelectValue placeholder="Select an image style" /></SelectTrigger>
                      </FormControl>
                      <SelectContent>{IMAGE_STYLES.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                    </Select>
                  </FormItem>
                )}
              />
            </div>
            
            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <Button type="submit" size="lg" className="flex-1" disabled={isLoading}>
                <WandSparkles className="mr-2 h-5 w-5" />
                {isLoading ? 'Crafting Excuse...' : 'Generate Excuse'}
              </Button>
              <Button type="button" variant="secondary" size="lg" className="flex-1" onClick={handleSurpriseMe} disabled={isLoading}>
                <Sparkles className="mr-2 h-5 w-5" />
                Surprise Me
              </Button>
            </div>
          </form>
        </Form>
      </div>


      <div className="mt-12">
        {isLoading && (
          <div className="space-y-4">
            <Skeleton className="h-48 w-full" />
            <div className="flex justify-end space-x-2">
              <Skeleton className="h-10 w-10 rounded-full" />
              <Skeleton className="h-10 w-10 rounded-full" />
              <Skeleton className="h-10 w-10 rounded-full" />
            </div>
          </div>
        )}
        {latestExcuse && <ExcuseCard excuseData={latestExcuse} onToggleFavorite={handleToggleFavorite} isFavorite={user ? userFavorites.includes(latestExcuse.id) : (localExcuses.find(e=>e.id === latestExcuse.id)?.isFavorite || false)} />}
        {!isLoading && !latestExcuse && !apiError && (
            <HowToGuide />
        )}
      </div>
    </div>
  );
}


export default function Home() {
  return (
    <React.Suspense fallback={<div>Loading...</div>}>
      <HomePageContent />
    </React.Suspense>
  )
}
