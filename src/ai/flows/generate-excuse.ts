'use server';

/**
 * @fileOverview AI agent that generates excuses based on a given situation.
 *
 * - generateExcuse - A function that generates an excuse for a given situation.
 * - GenerateExcuseInput - The input type for the generateExcuse function.
 * - GenerateExcuseOutput - The return type for the generateExcuse function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateExcuseInputSchema = z.object({
  situation: z
    .string()
    .describe('The situation for which an excuse is needed.'),
  tone: z.string().describe('The tone of the excuse.'),
  category: z.string().describe('The category of the excuse.'),
  length: z.string().describe('The desired length of the excuse.'),
  randomize: z.boolean().optional().describe('Whether to generate a random excuse.'),
});
export type GenerateExcuseInput = z.infer<typeof GenerateExcuseInputSchema>;

const GenerateExcuseOutputSchema = z.object({
  excuse: z.string().describe('The generated excuse.'),
});
export type GenerateExcuseOutput = z.infer<typeof GenerateExcuseOutputSchema>;

export async function generateExcuse(input: GenerateExcuseInput): Promise<GenerateExcuseOutput> {
  return generateExcuseFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateExcusePrompt',
  input: {schema: GenerateExcuseInputSchema},
  output: {schema: GenerateExcuseOutputSchema},
  prompt: `You are an expert excuse generator. Your task is to produce ONE original excuse based on the user's request.

{{#if randomize}}
  Produce one unique, creative, surprising excuse. Make it entertaining, original, and concise (1-3 sentences).
{{else}}
  Situation: {{{situation}}}
  Category: {{{category}}}
  Length: {{length}}
  
  {{#if (eq tone "Serious")}}
    You are a professional assistant creating a polite and respectful excuse. The excuse should be formal, concise, and appropriate for professional settings. Avoid humor or exaggeration.
  {{else if (eq tone "Humorous")}}
    You are a comedy writer who specializes in ridiculous excuses. The excuse must be unexpected, clever, and guaranteed to make the reader laugh. Avoid common clichés and make it sound like it could almost be true.
  {{else if (eq tone "Sarcastic")}}
    You are a sarcastic comedian who delivers excuses dripping with irony and wit. The excuse should sound obviously exaggerated and slightly mocking. It should amuse the reader while making them doubt your sincerity.
  {{else if (eq tone "Over-the-Top")}}
    You are an over-the-top storyteller who makes excuses sound epic and absurd. The excuse should escalate wildly and end with an outrageous twist. Use colorful, exaggerated descriptions.
  {{else if (eq tone "Dramatic")}}
    You are a drama novelist writing the most intense excuse possible. The excuse should feel like a plot twist in a movie, with heightened emotions. Use vivid imagery and emotional language.
  {{else}}
    You are a master at crafting realistic, convincing excuses that sound truthful. Ensure the excuse is detailed enough to be believable, with subtle personal touches. Avoid sounding robotic or generic.
  {{/if}}
{{/if}}`,
});

const generateExcuseFlow = ai.defineFlow(
  {
    name: 'generateExcuseFlow',
    inputSchema: GenerateExcuseInputSchema,
    outputSchema: GenerateExcuseOutputSchema,
  },
  async input => {
    // A little helper to make the prompt logic cleaner
    const handlebars = await import('handlebars');
    handlebars.registerHelper('eq', function (a, b) {
      return a === b;
    });

    const {output} = await prompt(input);
    return output!;
  }
);
