'use server';
/**
 * @fileOverview A Genkit flow for conversing with the Gemini models.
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

/**
 * Main entry point for chatting with the AI.
 * Handles security errors like leaked API keys gracefully.
 */
export async function chatWithGeminiFlash(input: ChatWithGeminiFlashInput): Promise<ChatWithGeminiFlashOutput> {
  try {
    return await chatWithGeminiFlashFlow(input);
  } catch (error: any) {
    // If the API key is leaked or forbidden (403), provide actionable advice to the user.
    const errorMessage = error.message?.toLowerCase() || '';
    if (errorMessage.includes('leaked') || errorMessage.includes('403') || errorMessage.includes('forbidden')) {
      return { 
        response: `### ⚠️ Security Alert: API Key Revoked\n\nIt appears your **Gemini API Key** has been reported as leaked and has been automatically revoked by Google for your security. \n\n**To restore service:**\n1. Go to the [Google AI Studio API Keys page](https://aistudio.google.com/app/apikey).\n2. Generate a **new API key**.\n3. Update your environment variables (e.g., \`GOOGLE_GENAI_API_KEY\`) with the new value.\n4. Restart your application.`
      };
    }
    
    // Log unexpected errors and return a generic message
    console.error('Genkit Flow Error:', error);
    return { 
      response: "### ❌ System Error\nAn unexpected error occurred while communicating with the intelligence core. Please check your connection or system logs." 
    };
  }
}

// Define a prompt preparer to construct the text prompt using Handlebars.
const chatPromptPreparer = ai.definePrompt({
  name: 'chatPromptPreparer',
  input: { schema: ChatWithGeminiFlashInputSchema },
  output: { schema: z.string() }, 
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
    // This call uses the default model 'gemini-2.5-flash' defined in genkit.ts
    const { output: preparedPromptText } = await chatPromptPreparer(input);

    let fullResponse = '';
    // Streaming response for low latency
    const { stream, response } = ai.generateStream({
      model: 'googleai/gemini-2.5-flash',
      prompt: [
        { text: preparedPromptText } 
      ],
    });

    for await (const chunk of stream) {
      if (chunk.text) {
        fullResponse += chunk.text;
      }
    }
    await response; 

    return { response: fullResponse };
  }
);