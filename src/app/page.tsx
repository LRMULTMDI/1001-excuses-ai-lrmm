
'use client';

import * as React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useSearchParams, useRouter } from 'next/navigation';
import { generateExcuse } from '@/ai/flows/generate-excuse';
import { generateSurpriseExcuse } from '@/ai/flows/surprise-me-excuse';
import { useLocalStorage } from '@/hooks/useLocalStorage';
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

const TONES = ['Serious', 'Humorous', 'Sarcastic', 'Over-the-Top', 'Dramatic', 'Believable'];
const CATEGORIES = ['Work', 'School', 'Social Events', 'Relationships', 'Family', 'Miscellaneous'];
const LENGTHS = ['Short & Snappy', 'Medium', 'Story Mode'];

const formSchema = z.object({
  situation: z.string().min(10, 'Please describe your situation in at least 10 characters.').max(800),
  tone: z.string(),
  category: z.string(),
  length: z.string(),
});

function HomePageContent() {
  const [isLoading, setIsLoading] = React.useState(false);
  const [latestExcuse, setLatestExcuse] = React.useState<Excuse | null>(null);
  const [excuses, setExcuses] = useLocalStorage<Excuse[]>('excuses', []);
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
    },
  });
  
  const addExcuseToHistory = (newExcuse: Excuse) => {
      setLatestExcuse(newExcuse);
      setExcuses(prev => [newExcuse, ...prev.filter(e => e.id !== newExcuse.id)]);
  }

  const handleError = (error: any) => {
    console.error(error);
    const errorMessage = error.message || 'An unknown error occurred.';
    if (errorMessage.includes('API_KEY_SERVICE_BLOCKED') || errorMessage.includes('403 Forbidden')) {
      setApiError('The AI service is currently unavailable. Please ensure the "Generative Language API" is enabled in your Google Cloud project and that your API key is correct.');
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
      const newExcuse: Excuse = {
        id: new Date().toISOString(),
        excuse: result.excuse,
        isFavorite: false,
        createdAt: new Date().toISOString(),
        imageUrl: result.imageUrl,
        situation: values.situation,
        tone: values.tone,
        category: values.category,
        length: values.length,
      };
      addExcuseToHistory(newExcuse);
    } catch (error) {
      handleError(error);
    } finally {
      setIsLoading(false);
    }
  }, [setExcuses, toast]);

  React.useEffect(() => {
    const situation = searchParams.get('situation');
    if (situation) {
      const decodedSituation = decodeURIComponent(situation);
      form.setValue('situation', decodedSituation);
      // Use a timeout to ensure the state has updated before submitting
      setTimeout(() => {
        form.handleSubmit(handleGenerateExcuse)();
      }, 100);
      // Clean the URL
      router.replace('/', {scroll: false});
    }
  }, [searchParams, form, handleGenerateExcuse, router]);

  const handleSurpriseMe = async () => {
    setIsLoading(true);
    setLatestExcuse(null);
    setApiError(null);
    try {
      const result = await generateSurpriseExcuse();
      const newExcuse: Excuse = {
        id: new Date().toISOString(),
        excuse: result.excuse,
        situation: 'A surprise!',
        tone: 'Humorous',
        category: 'Miscellaneous',
        length: 'Medium',
        isFavorite: false,
        createdAt: new Date().toISOString(),
      };
      addExcuseToHistory(newExcuse);
    } catch (error) {
      handleError(error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleFavorite = (id: string) => {
    setExcuses(prev => prev.map(e => (e.id === id ? { ...e, isFavorite: !e.isFavorite } : e)));
    if (latestExcuse && latestExcuse.id === id) {
      setLatestExcuse(prev => (prev ? { ...prev, isFavorite: !prev.isFavorite } : null));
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

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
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
                    <Select onValuechange={field.onChange} defaultValue={field.value} disabled={isLoading}>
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
        {latestExcuse && <ExcuseCard excuseData={latestExcuse} onToggleFavorite={handleToggleFavorite} />}
        {!isLoading && !latestExcuse && !apiError && (
          <div className="text-center py-16 border-2 border-dashed border-border/50 rounded-lg">
             <h2 className="text-xl font-semibold text-muted-foreground">Your masterpiece awaits</h2>
             <p className="text-muted-foreground mt-2">Fill out the form above or pick a template to start.</p>
          </div>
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
