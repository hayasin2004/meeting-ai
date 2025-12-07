
import { GoogleGenerativeAI } from '@google/generative-ai';

// Allow streaming responses up to 5 minutes
export const maxDuration = 300;

export async function POST(req: Request) {
    const { prompt } = await req.json();

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
        return new Response("JSON Error: GEMINI_API_KEY is missing", { status: 500 });
    }

    try {
        const genAI = new GoogleGenerativeAI(apiKey);
        // Using confirm available model from user's list
        const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

        const result = await model.generateContentStream(prompt);

        // Create a ReadableStream from the Gemini stream
        const stream = new ReadableStream({
            async start(controller) {
                const encoder = new TextEncoder();
                try {
                    for await (const chunk of result.stream) {
                        const chunkText = chunk.text();
                        controller.enqueue(encoder.encode(chunkText));
                    }
                    controller.close();
                } catch (e) {
                    console.error("Stream processing error:", e);
                    controller.error(e);
                }
            }
        });

        return new Response(stream, {
            headers: {
                'Content-Type': 'text/plain; charset=utf-8',
                'Transfer-Encoding': 'chunked',
            },
        });

    } catch (e: any) {
        console.error('Error in /api/discussion:', e);
        return new Response("Error executing Gemini API: " + e.message, { status: 500 });
    }
}
