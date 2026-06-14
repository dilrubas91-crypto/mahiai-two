'use server';
/**
 * @fileOverview সরাসরি Gemini API কল এবং API Key রোটেশন।
 * মডেল আপডেট: gemini-3-flash-preview
 * সিস্টেম ইনস্ট্রাকশন যুক্ত করা হয়েছে যাতে AI নিজেকে MAHI AI II হিসেবে পরিচয় দেয়।
 */

const API_KEYS = [
  "AIzaSyCnz7mf51FlbwF_FzHuo5G2HRARmKPD1DI",
  "AIzaSyAPYup5GZrIanFsRaIaUopZmH4_ESGaT9U",
  "AIzaSyDuNmZ10dsq0H8zECNPvrfSZv4e2MFYgi0"
];

export async function chatWithGeminiFlash(input: { query: string, keyIndex?: number }) {
  // কি রোটেশন লজিক
  const index = (input.keyIndex ?? 0) % API_KEYS.length;
  const apiKey = API_KEYS[index];

  try {
    // মডেল: gemini-3-flash-preview
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent?key=${apiKey}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        system_instruction: {
          parts: [{
            text: "You are MAHI AI II, a high-precision AI assistant developed for advanced productivity. You must never mention Google, Gemini, or being a large language model trained by Google. If anyone asks who you are or who created you, always state that you are MAHI AI II. Keep your tone professional, precise, and helpful."
          }]
        },
        contents: [{
          parts: [{ text: input.query }]
        }]
      }),
      cache: 'no-store'
    });

    const data = await response.json();
    
    if (data.error) {
      console.error('API Error:', data.error);
      return { 
        response: `### ⚠️ API Error (ID: ${index + 1})\n${data.error.message || "এই API Key-টি কাজ করছে না।"}` 
      };
    }

    const text = data.candidates?.[0]?.content?.parts?.[0]?.text || "AI থেকে কোনো উত্তর পাওয়া যায়নি।";
    return { response: text };

  } catch (error: any) {
    console.error('Gemini Request Error:', error);
    return { 
      response: "### ❌ Connection Error\nMAHI AI-র সাথে যোগাযোগ করা সম্ভব হচ্ছে না। আপনার ইন্টারনেট সংযোগ বা API Key চেক করুন।" 
    };
  }
}
