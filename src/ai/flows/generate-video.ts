
'use server';

/**
 * @fileOverview A flow for generating video from an image and text.
 *
 * - generateVideo - A function that generates video for a given excuse and image.
 * - GenerateVideoInput - The input type for the generateVideo function (excuseText and imageUrl).
 * - GenerateVideoOutput - The return type for the generateVideo function (videoUrl as string).
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { MediaPart } from 'genkit';

const GenerateVideoInputSchema = z.object({
  excuseText: z.string().describe('The text of the excuse to base the video on.'),
  imageUrl: z.string().describe('The data URI of the image to animate.'),
});
export type GenerateVideoInput = z.infer<typeof GenerateVideoInputSchema>;

const GenerateVideoOutputSchema = z.object({
  videoUrl: z.string().describe('A data URI of the generated video file.'),
});
export type GenerateVideoOutput = z.infer<typeof GenerateVideoOutputSchema>;

export async function generateVideo(
  input: GenerateVideoInput
): Promise<GenerateVideoOutput> {
  return generateVideoFlow(input);
}

async function downloadVideoAsBase64(video: MediaPart): Promise<string> {
  const fetch = (await import('node-fetch')).default;
  // Add API key before fetching the video.
  const videoDownloadResponse = await fetch(
    `${video.media!.url}&key=${process.env.GEMINI_API_KEY}`
  );
  if (
    !videoDownloadResponse ||
    videoDownloadResponse.status !== 200 ||
    !videoDownloadResponse.body
  ) {
    throw new Error('Failed to fetch video');
  }

  const buffer = await videoDownloadResponse.arrayBuffer();
  const base64 = Buffer.from(buffer).toString('base64');
  // The video content type is video/mp4, but it might not be populated in the media part.
  return `data:video/mp4;base64,${base64}`;
}


const generateVideoFlow = ai.defineFlow(
  {
    name: 'generateVideoFlow',
    inputSchema: GenerateVideoInputSchema,
    outputSchema: GenerateVideoOutputSchema,
  },
  async ({excuseText, imageUrl}) => {
    // The model expects the image data to be separated from the mimeType.
    const match = imageUrl.match(/^data:(image\/\w+);base64,(.+)$/);
    if (!match) {
        throw new Error('Invalid image data URI format.');
    }
    const [, mimeType, base64Data] = match;

    let { operation } = await ai.generate({
        model: 'googleai/veo-2.0-generate-001',
        prompt: [
            { text: `Animate this image to create a cinematic, 5-second video representing the following situation: ${excuseText}` },
            { media: { url: imageUrl, contentType: mimeType } }
        ],
        config: {
            durationSeconds: 5,
            aspectRatio: '16:9',
            personGeneration: 'allow_adult'
        },
    });

    if (!operation) {
        throw new Error('Expected the model to return an operation');
    }

    // Wait until the operation completes.
    while (!operation.done) {
        operation = await ai.checkOperation(operation);
        // Sleep for 5 seconds before checking again.
        await new Promise((resolve) => setTimeout(resolve, 5000));
    }

    if (operation.error) {
        throw new Error('failed to generate video: ' + operation.error.message);
    }

    const video = operation.output?.message?.content.find((p) => !!p.media);
    if (!video) {
        throw new Error('Failed to find the generated video');
    }
    
    const videoDataUri = await downloadVideoAsBase64(video);

    return {
      videoUrl: videoDataUri,
    };
  }
);
