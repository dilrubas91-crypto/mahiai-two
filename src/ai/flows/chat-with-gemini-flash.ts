'use server';
/**
 * @fileOverview A Genkit flow for conversing with the 'gemini-3-flash-preview' model.
 *
 * - chatWithGeminiFlash - A function that handles sending a text query and receiving an AI-generated response.
 * - ChatWithGeminiFlashInput - The input type for the chatWithGeminiFlash function.
 * - ChatWithGeminiFlashOutput - The return type for the chatWithGeminiFlash function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const ChatWithGeminiFlashInputSchema = z.object({
  query: z.string().describe('The user’s text query to the model.'),
});
export type ChatWithGeminiFlashInput = z.infer<typeof ChatWithGeminiFlashInputSchema>;

const ChatWithGeminiFlashOutputSchema = z.object({
  response: z.string().describe('The AI-generated response, formatted with markdown.'),
});
export type ChatWithGeminiFlashOutput = z.infer<typeof ChatWithGeminiFlashOutputSchema>;

export async function chatWithGeminiFlash(input: ChatWithGeminiFlashInput): Promise<ChatWithGeminiFlashOutput> {
  return chatWithGeminiFlashFlow(input);
}

// Define a prompt preparer to construct the text prompt using Handlebars.
// This object is then called by the flow to get the prompt content.
const chatPromptPreparer = ai.definePrompt({
  name: 'chatPromptPreparer',
  input: { schema: ChatWithGeminiFlashInputSchema },
  output: { schema: z.string() }, // Output is a simple string to be used as the prompt for the model
  prompt: `You are a helpful AI assistant. Respond to the user's query in markdown format.

Query: {{{query}}}`,
});

const chatWithGeminiFlashFlow = ai.defineFlow(
  {
    name: 'chatWithGeminiFlashFlow',
    inputSchema: ChatWithGeminiFlashInputSchema,
    outputSchema: ChatWithGeminiFlashOutputSchema,
  },
  async (input) => {
    // Use the prompt preparer to get the actual prompt string that includes markdown instructions.
    const { output: preparedPromptText } = await chatPromptPreparer(input);

    let fullResponse = '';
    // Use ai.generateStream to get real-time streaming responses from the 'gemini-3-flash-preview' model.
    const { stream, response } = ai.generateStream({
      model: 'googleai/gemini-3-flash-preview',
      prompt: [
        { text: preparedPromptText } // The prepared prompt text is passed as a text part
      ],
    });

    // Iterate over the stream chunks to build the full response.
    for await (const chunk of stream) {
      if (chunk.text) {
        fullResponse += chunk.text;
      }
    }
    await response; // Ensure the full stream has completed and all data is received.

    return { response: fullResponse };
  }
);
