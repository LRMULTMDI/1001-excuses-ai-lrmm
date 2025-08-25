'use client';

import * as React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { generateExcuse } from '@/ai/flows/generate-excuse';
import { generateSurpriseExcuse } from '@/ai/flows/surprise-me-excuse';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import type { Excuse } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { ExcuseCard } from '@/components/ExcuseCard';
import { Sparkles, WandSparkles, Bot } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

const TONES = ['Serious', 'Humorous', 'Sarcastic', 'Over-the-Top', 'Believable'];
const CATEGORIES = ['Work', 'School', 'Social Events', 'Relationships', 'Family', 'Miscellaneous'];
const LENGTHS = ['Short & Snappy', 'Medium', 'Story Mode'];

const formSchema = z.object({
  situation: z.string().min(10, 'Please describe your situation in at least 10 characters.').max(800),
  tone: z.string(),
  category: z.string(),
  length: z.string(),
  randomize: z.boolean(),
});

export default function Home() {
  const [isLoading, setIsLoading] = React.useState(false);
  const [latestExcuse, setLatestExcuse] = React.useState<Excuse | null>(null);
  const [excuses, setExcuses] = useLocalStorage<Excuse[]>('excuses', []);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      situation: '',
      tone: 'Serious',
      category: 'Work',
      length: 'Medium',
      randomize: false,
    },
  });

  const randomize = form.watch('randomize');

  React.useEffect(() => {
    if (randomize) {
      form.clearErrors('situation');
    }
  }, [randomize, form]);

  const handleGenerateExcuse = async (values: z.infer<typeof formSchema>) => {
    setIsLoading(true);
    setLatestExcuse(null);
    try {
      const result = await generateExcuse(values);
      const newExcuse: Excuse = {
        id: new Date().toISOString(),
        excuse: result.excuse,
        isFavorite: false,
        createdAt: new Date().toISOString(),
        ...values,
      };
      setLatestExcuse(newExcuse);
      setExcuses(prev => [newExcuse, ...prev]);
    } catch (error) {
      console.error(error);
      toast({
        variant: 'destructive',
        title: 'Oh no! Something went wrong.',
        description: 'There was a problem with generating your excuse. Please try again.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSurpriseMe = async () => {
    setIsLoading(true);
    setLatestExcuse(null);
    try {
      const result = await generateSurpriseExcuse();
      const newExcuse: Excuse = {
        id: new Date().toISOString(),
        excuse: result.excuse,
        situation: 'A surprise!',
        tone: 'Humorous',
        category: 'Miscellaneous',
        length: 'Medium',
        randomize: true,
        isFavorite: false,
        createdAt: new Date().toISOString(),
      };
      setLatestExcuse(newExcuse);
      setExcuses(prev => [newExcuse, ...prev]);
    } catch (error) {
      console.error(error);
      toast({
        variant: 'destructive',
        title: 'Oh no! Something went wrong.',
        description: 'There was a problem with surprising you. Please try again.',
      });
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
          A Thousand and One Excuses
        </h1>
        <p className="mt-4 text-lg text-muted-foreground">
          Your personal AI-powered excuse generator for any situation.
        </p>
      </header>

      <div className="bg-secondary/30 border border-border rounded-lg p-6 md:p-8">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleGenerateExcuse)} className="space-y-8">
            <FormField
              control={form.control}
              name="situation"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-base font-semibold">Situation</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="e.g., I missed my meeting because..."
                      className="min-h-[100px] text-base bg-background/70"
                      disabled={randomize || isLoading}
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
                    <Select onValueChange={field.onChange} defaultValue={field.value} disabled={randomize || isLoading}>
                      <FormControl>
                        <SelectTrigger className="bg-background/70"><SelectValue placeholder="Select a tone" /></SelectTrigger>
                      </FormControl>
                      <SelectContent>{TONES.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
                    </Select>
                  </FormItem>
                )}
              />
              <FormField control={form.control} name="category" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Category</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value} disabled={randomize || isLoading}>
                      <FormControl>
                        <SelectTrigger className="bg-background/70"><SelectValue placeholder="Select a category" /></SelectTrigger>
                      </FormControl>
                      <SelectContent>{CATEGORIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                    </Select>
                  </FormItem>
                )}
              />
              <FormField control={form.control} name="length" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Length</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value} disabled={randomize || isLoading}>
                      <FormControl>
                        <SelectTrigger className="bg-background/70"><SelectValue placeholder="Select a length" /></SelectTrigger>
                      </FormControl>
                      <SelectContent>{LENGTHS.map(l => <SelectItem key={l} value={l}>{l}</SelectItem>)}</SelectContent>
                    </Select>
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="randomize"
              render={({ field }) => (
                <FormItem className="flex flex-row items-center justify-between rounded-lg border border-border bg-background/50 p-4">
                   <div className="flex items-center space-x-3">
                    <Bot className="h-5 w-5 text-primary"/>
                    <FormLabel className="text-base m-0">Let AI choose the best options for my situation</FormLabel>
                  </div>
                  <FormControl>
                    <Switch checked={field.value} onCheckedChange={field.onChange} disabled={isLoading} />
                  </FormControl>
                </FormItem>
              )}
            />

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
            <Skeleton className="h-24 w-full" />
            <div className="flex justify-end space-x-2">
              <Skeleton className="h-10 w-10 rounded-full" />
              <Skeleton className="h-10 w-10 rounded-full" />
              <Skeleton className="h-10 w-10 rounded-full" />
            </div>
          </div>
        )}
        {latestExcuse && <ExcuseCard excuseData={latestExcuse} onToggleFavorite={handleToggleFavorite} />}
        {!isLoading && !latestExcuse && (
          <div className="text-center py-16 border-2 border-dashed border-border/50 rounded-lg">
             <h2 className="text-xl font-semibold text-muted-foreground">Your masterpiece awaits</h2>
             <p className="text-muted-foreground mt-2">Fill out the form above to generate your first excuse.</p>
          </div>
        )}
      </div>
    </div>
  );
}
