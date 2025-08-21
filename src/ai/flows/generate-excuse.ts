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
  prompt: `You are an expert excuse generator.
{{#if randomize}}
  Produce one unique, creative, surprising excuse. Make it entertaining, original, and concise (1-3 sentences).
{{else}}
  Situation: {{{situation}}}
  Tone: {{{tone}}}
  Category: {{{category}}}
  Length: {{length}}
  Produce ONE original excuse that matches tone and category. Avoid repeating common cliches, keep it human-like and believable or funny depending on tone.
{{/if}}`,
});

const generateExcuseFlow = ai.defineFlow(
  {
    name: 'generateExcuseFlow',
    inputSchema: GenerateExcuseInputSchema,
    outputSchema: GenerateExcuseOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
