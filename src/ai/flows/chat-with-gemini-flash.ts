'use server';
/**
 * @fileOverview Gemini API-র সাথে কথা বলার সহজ মাধ্যম।
 */

import { ai } from '@/ai/genkit';

export async function chatWithGeminiFlash(input: { query: string }) {
  try {
    // সরাসরি Gemini API কল করা হচ্ছে
    const { text } = await ai.generate(input.query);
    return { response: text };
  } catch (error: any) {
    console.error('Gemini Error:', error);
    
    // যদি API Key লিক হয়ে থাকে বা অন্য কোনো সমস্যা হয়, সেটি পরিষ্কারভাবে জানানো হবে
    if (error.message?.includes('leaked') || error.message?.includes('403')) {
      return { 
        response: "### ⚠️ API Key Error\nআপনার Gemini API Key-টি অবৈধ বা লিক হয়ে গেছে। দয়া করে Google AI Studio থেকে নতুন একটি কী (Key) নিয়ে আপনার এনভায়রনমেন্ট ভেরিয়েবলে যুক্ত করুন।" 
      };
    }
    
    return { 
      response: "### ❌ Error\nGemini থেকে উত্তর পাওয়া যায়নি। আপনার নেটওয়ার্ক কানেকশন অথবা API Key চেক করুন।" 
    };
  }
}
