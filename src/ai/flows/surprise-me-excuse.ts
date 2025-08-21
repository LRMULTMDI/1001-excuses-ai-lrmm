'use server';
/**
 * @fileOverview A flow for generating a surprise excuse without a specific situation.
 *
 * - generateSurpriseExcuse - A function that generates a random excuse.
 * - SurpriseMeExcuseInput - The input type for the generateSurpriseExcuse function (empty object).
 * - SurpriseMeExcuseOutput - The return type for the generateSurpriseExcuse function (excuse as string).
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SurpriseMeExcuseInputSchema = z.object({});
export type SurpriseMeExcuseInput = z.infer<typeof SurpriseMeExcuseInputSchema>;

const SurpriseMeExcuseOutputSchema = z.object({
  excuse: z.string().describe('A randomly generated excuse.'),
});
export type SurpriseMeExcuseOutput = z.infer<typeof SurpriseMeExcuseOutputSchema>;

export async function generateSurpriseExcuse(): Promise<SurpriseMeExcuseOutput> {
  return surpriseMeExcuseFlow({});
}

const prompt = ai.definePrompt({
  name: 'surpriseMeExcusePrompt',
  input: {schema: SurpriseMeExcuseInputSchema},
  output: {schema: SurpriseMeExcuseOutputSchema},
  prompt: `You are an expert excuse generator.

Produce one unique, creative, surprising, and funny excuse.

Make it entertaining, original, and concise (2-3 sentences). Avoid repeating common cliches, keep it human-like and believable or funny.
`,
});

const surpriseMeExcuseFlow = ai.defineFlow(
  {
    name: 'surpriseMeExcuseFlow',
    inputSchema: SurpriseMeExcuseInputSchema,
    outputSchema: SurpriseMeExcuseOutputSchema,
  },
  async () => {
    const {output} = await prompt({});
    return output!;
  }
);
