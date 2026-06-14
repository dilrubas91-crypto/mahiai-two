
'use server';
/**
 * @fileOverview A simplified Genkit flow for conversing with Gemini.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const ChatWithGeminiFlashInputSchema = z.object({
  query: z.string().describe('The user’s text query.'),
});
export type ChatWithGeminiFlashInput = z.infer<typeof ChatWithGeminiFlashInputSchema>;

const ChatWithGeminiFlashOutputSchema = z.object({
  response: z.string().describe('The AI-generated response.'),
});
export type ChatWithGeminiFlashOutput = z.infer<typeof ChatWithGeminiFlashOutputSchema>;

export async function chatWithGeminiFlash(input: ChatWithGeminiFlashInput): Promise<ChatWithGeminiFlashOutput> {
  try {
    return await chatWithGeminiFlashFlow(input);
  } catch (error: any) {
    console.error('Gemini API Error:', error);
    return { 
      response: "### ❌ Error\nFailed to get a response from Gemini. Please check your API key and network connection." 
    };
  }
}

const chatWithGeminiFlashFlow = ai.defineFlow(
  {
    name: 'chatWithGeminiFlashFlow',
    inputSchema: ChatWithGeminiFlashInputSchema,
    outputSchema: ChatWithGeminiFlashOutputSchema,
  },
  async (input) => {
    const { text } = await ai.generate({
      prompt: input.query,
    });

    return { response: text };
  }
);
