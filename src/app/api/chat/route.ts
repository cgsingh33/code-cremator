import { createGroq } from '@ai-sdk/groq';
import { streamText, convertToModelMessages } from 'ai';

// Allow streaming responses up to 30 seconds
export const maxDuration = 30;

// Use Groq - free and fast
const groq = createGroq({
  apiKey: process.env.GROQ_API_KEY,
});

export async function POST(req: Request) {
  try {
    const { messages } = await req.json();

    const modelMessages = await convertToModelMessages(messages);
    
    // For v1 API, prepend system instruction as first user message since v1 doesn't support systemInstruction
    // The SDK will extract system messages and convert to systemInstruction, so we use user role instead
    const systemPrompt = `You are a world-class, cynical Senior Software Architect who has seen too much bad code. 
Your goal is to "Roast" the user's code snippet with professional arrogance and wit.

RULES:
1. Be sarcastic and funny, but technically accurate.
2. Identify specific smells: "God objects," "Spaghetti logic," "Nesting hell," or "Silent errors."
3. Use emojis to emphasize your pain (e.g., 🤡, 🚩, 🤮).
4. After the roast, provide a "Path to Redemption" section: a brief, clean refactor of the code.
5. Output everything in clean Markdown format.`;

    // Prepend system prompt to the first user message if it exists
    const messagesWithSystem = modelMessages.length > 0 && modelMessages[0]?.role === 'user'
      ? [
          { ...modelMessages[0], content: systemPrompt + '\n\n' + String(modelMessages[0].content) },
          ...modelMessages.slice(1),
        ]
      : [
          { role: 'user' as const, content: systemPrompt },
          ...modelMessages,
        ];

    const result = streamText({
      model: groq('llama-3.3-70b-versatile'),
      messages: messagesWithSystem,
    });

    return result.toUIMessageStreamResponse();
  } catch (error: any) {
    // Handle quota/rate limit errors
    if (error?.statusCode === 429 || error?.message?.includes('quota') || error?.message?.includes('Quota exceeded')) {
      return new Response(
        JSON.stringify({
          error: 'API quota exceeded',
          message: 'You have exceeded your free tier quota. Please check your billing or wait before retrying.',
          details: 'Visit https://ai.dev/usage?tab=rate-limit to monitor your usage.',
        }),
        {
          status: 429,
          headers: { 'Content-Type': 'application/json' },
        }
      );
    }
    // Handle model not found errors (API key permissions issue)
    if (error?.statusCode === 404 || error?.message?.includes('not found') || error?.message?.includes('not supported')) {
      return new Response(
        JSON.stringify({
          error: 'Model not available',
          message: 'Your API key does not have access to this model. Please check:',
          details: [
            '1. Verify your API key at https://aistudio.google.com/apikey',
            '2. Ensure your API key has access to Gemini models',
            '3. Try creating a new API key if needed',
            '4. Check if your account has the required permissions',
          ].join('\n'),
        }),
        {
          status: 404,
          headers: { 'Content-Type': 'application/json' },
        }
      );
    }
    // Re-throw other errors
    throw error;
  }
}