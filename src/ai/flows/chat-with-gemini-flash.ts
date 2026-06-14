'use server';
/**
 * @fileOverview Gemini API-র সাথে সরাসরি কথা বলার মাধ্যম এবং API Key রোটেশন।
 */

const API_KEYS = [
  "AIzaSyCnz7mf51FlbwF_FzHuo5G2HRARmKPD1DI",
  "AIzaSyAPYup5GZrIanFsRaIaUopZmH4_ESGaT9U",
  "AIzaSyDuNmZ10dsq0H8zECNPvrfSZv4e2MFYgi0"
];

export async function chatWithGeminiFlash(input: { query: string, keyIndex?: number }) {
  // কি রোটেশন লজিক: ইনপুট ইনডেক্স অনুযায়ী কি সিলেক্ট করা
  const index = (input.keyIndex ?? 0) % API_KEYS.length;
  const apiKey = API_KEYS[index];

  try {
    // সরাসরি Gemini API-তে ফেচ (Fetch) কল
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [{
          parts: [{ text: input.query }]
        }]
      }),
      cache: 'no-store'
    });

    const data = await response.json();
    
    if (data.error) {
      console.error('API Error:', data.error);
      throw new Error(data.error.message);
    }

    const text = data.candidates?.[0]?.content?.parts?.[0]?.text || "AI থেকে কোনো উত্তর পাওয়া যায়নি।";
    return { response: text };

  } catch (error: any) {
    console.error('Gemini Request Error:', error);
    
    // কি (Key) সংক্রান্ত সমস্যা হলে বিশেষ মেসেজ
    if (error.message?.includes('API key') || error.message?.includes('403') || error.message?.includes('permission')) {
      return { 
        response: `### ⚠️ API Key Error (ID: ${index + 1})\nএই API Key-টি ব্লকড বা অবৈধ। সিস্টেম অটোমেটিক অন্য একটি কি (Key) ব্যবহার করার চেষ্টা করবে।` 
      };
    }
    
    return { 
      response: "### ❌ Connection Error\nGemini-র সাথে যোগাযোগ করা সম্ভব হচ্ছে না। আপনার ইন্টারনেট সংযোগ বা API Key চেক করুন।" 
    };
  }
}
