
import { createGoogleGenerativeAI } from '@ai-sdk/google';
import { streamText } from 'ai';
import dotenv from 'dotenv';
import { GoogleGenerativeAI } from '@google/generative-ai'; // fallback check

dotenv.config({ path: '.env.local' });

// Hardcoded key verified to work
const apiKey = process.env.GEMINI_API_KEY || "AIzaSyArBDCnowIzp2B-XmH8VbvWKzUdskgGmQA";

const google = createGoogleGenerativeAI({
    apiKey: apiKey,
});

async function main() {
    try {
        const modelName = 'gemini-2.5-pro';
        console.log(`Testing model: ${modelName}`);

        const context = {
            title: "Test Meeting",
            format: "Debate",
            agendaItems: [{ content: "Should we use AI?" }, { content: "Budget implications" }],
            participants: [
                { name: "Alice", role: "Optimist" },
                { name: "Bob", role: "Skeptic" }
            ]
        };

        const prompt = `
        You are an AI simulating a meeting discussion.
        
        Meeting Context:
        Title: ${context.title}
        Format: ${context.format}
        Agenda: ${context.agendaItems.map((i) => i.content).join(', ')}
        Participants: ${context.participants.map((p) => `${p.name} (${p.role})`).join(', ')}

        Instructions:
        1. Simulate a realistic conversation between the participants based on the agenda.
        2. Format the output STRICTLY as a JSON array of objects.
        3. Do NOT include any markdown formatting (like \`\`\`json or \`\`\`).
        4. Each object must have:
           - "speaker": Name of the participant.
           - "content": Their speech text.
        
        Example:
        [
          { "speaker": "Alice", "content": "Hello everyone." },
          { "speaker": "Bob", "content": "Hi Alice." }
        ]
        `;

        console.log("Sending prompt length:", prompt.length);

        const result = await streamText({
            model: google(modelName),
            prompt: prompt,
        });

        console.log('Stream started...');
        let fullText = "";
        for await (const textPart of result.textStream) {
            process.stdout.write(textPart);
            fullText += textPart;
        }
        console.log('\nStream finished.');

        // Check if output is clean JSON
        try {
            JSON.parse(fullText);
            console.log("Valid JSON received.");
        } catch (e) {
            console.error("Invalid JSON:", (e as any).message);
        }

    } catch (error: any) {
        console.error('Error in AI SDK test:', error);
        if (error.responseBody) {
            console.error('Response body:', await error.responseBody);
        }
    }
}

main();
