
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
  imageStyle: z.string().optional().describe('The desired style of the generated image.'),
});
export type GenerateExcuseInput = z.infer<typeof GenerateExcuseInputSchema>;

const GenerateExcuseOutputSchema = z.object({
  excuse: z.string().describe('The generated excuse.'),
  imageUrl: z.string().optional().describe('URL of a generated image relevant to the excuse. Will be a data URI.'),
});
export type GenerateExcuseOutput = z.infer<typeof GenerateExcuseOutputSchema>;

export async function generateExcuse(
  input: GenerateExcuseInput
): Promise<GenerateExcuseOutput> {
  return generateExcuseFlow(input);
}

const promptTemplates = {
  serious: [
    `You are a professional assistant creating a polite and respectful excuse. The excuse should be formal, concise, and appropriate for professional settings like work. Avoid humor or exaggeration.`,
    `Generate a realistic, polite excuse for the given situation that sounds completely natural and convincing.`,
    `Write a professional-sounding excuse suitable for work or formal settings.`,
  ],
  humorous: [
    `You are a comedy writer who specializes in ridiculous excuses. The excuse must be unexpected, clever, and guaranteed to make the reader laugh. Avoid common clichés and make it sound like it could almost be true.`,
    `Create a short, absurdly funny excuse that will make people laugh but still kind of make sense.`,
    `Write a hilariously over-the-top excuse that involves something unexpected like squirrels, UFOs, or malfunctioning kitchen appliances.`,
    `Make up a comically dramatic excuse that sounds ridiculous yet oddly plausible.`,
    `Write a witty, sarcastic excuse that makes the user sound charming rather than irresponsible.`,
  ],
  sarcastic: [
    `You are a sarcastic comedian who delivers excuses dripping with irony and wit. The excuse should sound obviously exaggerated and slightly mocking. It should amuse the reader while making them doubt your sincerity.`,
    `Write a witty, sarcastic excuse for the situation that makes the user sound charmingly irresponsible.`,
  ],
  'over-the-top': [
    `You are an over-the-top storyteller who makes excuses sound epic and absurd. The excuse should escalate wildly and end with an outrageous twist. Use colorful, exaggerated descriptions.`,
    `Write an overly dramatic, soap-opera-level excuse with intense emotions.`,
    `Create a suspenseful excuse that sounds like the plot of a movie.`,
  ],
  dramatic: [
    `You are a drama novelist writing the most intense excuse possible. The excuse should feel like a plot twist in a movie, with heightened emotions. Use vivid imagery and emotional language.`,
    `Write an overly dramatic, soap-opera-level excuse for the situation with intense emotions.`,
    `Create a suspenseful excuse for the situation that sounds like the plot of a movie.`,
    `Write an excuse for the situation that is full of mystery and leaves people curious.`,
    `Make an excuse for the situation that is exaggerated and emotional but still feels possible.`,
  ],
  believable: [
    `You are a master at crafting realistic, convincing excuses that sound truthful. Ensure the excuse is detailed enough to be believable, with subtle personal touches. Avoid sounding robotic or generic.`,
    `Generate a realistic, polite excuse for the situation that sounds completely natural and convincing.`,
    `Write a professional-sounding excuse for the situation suitable for work or formal settings.`,
    `Give me a short, believable excuse for the situation that won’t raise suspicion.`,
    `Write an excuse for the situation that is casual and friendly, as if talking to a friend.`,
  ],
};

type ToneKey = keyof typeof promptTemplates;


const excuseGenerationPrompt = ai.definePrompt({
    name: 'generateExcusePrompt',
    input: {schema: z.object({
      situation: z.string(),
      category: z.string(),
      length: z.string(),
      prompt: z.string(),
      imageStyle: z.string().optional(),
    })},
    output: {schema: z.object({
        excuse: z.string().describe('The generated excuse.'),
        imagePrompt: z.string().describe('A simple, 2-3 word prompt for an AI image generator that visually represents the excuse.'),
    })},
    prompt: `{{prompt}}

Here is the user's request:
Situation: {{{situation}}}
Category: {{{category}}}
Length: {{length}}
Image Style: {{imageStyle}}

First, produce ONE original excuse based on the user's request.
Second, create a simple prompt for an AI image generator that visually represents the excuse. This image prompt MUST incorporate the requested image style. For example, if the excuse is "a cat spilled my coffee" and the style is "Cartoon", the image prompt could be "A funny cartoon of a cat spilling coffee". If the style is "Photorealistic", it could be "A photorealistic image of a cat spilling coffee on a laptop".

Return only the excuse text and the image prompt in the specified format.`,
});


const generateExcuseFlow = ai.defineFlow(
  {
    name: 'generateExcuseFlow',
    inputSchema: GenerateExcuseInputSchema,
    outputSchema: GenerateExcuseOutputSchema,
  },
  async (input) => {
    const toneKey = input.tone.toLowerCase().replace(/\s+/g, '-') as ToneKey;
    const templates = promptTemplates[toneKey] || promptTemplates.believable;
    const randomTemplate =
      templates[Math.floor(Math.random() * templates.length)];

    const { output: textOutput } = await excuseGenerationPrompt({
      ...input,
      prompt: randomTemplate,
    });
    
    if(!textOutput){
        throw new Error("Could not generate excuse text.");
    }

    const { media } = await ai.generate({
        model: 'googleai/gemini-2.0-flash-preview-image-generation',
        prompt: textOutput.imagePrompt,
        config: {
          responseModalities: ['TEXT', 'IMAGE'],
        },
    });

    return {
        excuse: textOutput.excuse,
        imageUrl: media.url
    };
  }
);
