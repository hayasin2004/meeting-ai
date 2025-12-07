import { GoogleGenerativeAI } from '@google/generative-ai';

const apiKey = "AIzaSyArBDCnowIzp2B-XmH8VbvWKzUdskgGmQA";

const genAI = new GoogleGenerativeAI(apiKey);

async function listModels() {
    try {
        const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' }); // Dummy model to get client
        // Actually, the SDK doesn't expose listModels directly on the client instance in some versions, 
        // but let's try assuming the standard API usage if possible or just try to generate with a known working model to verify auth.
        // Wait, listModels is not on GoogleGenerativeAI instance. It's usually a separate call or not in the high-level SDK.
        // I will stick to a simpler verification: Try to generate content with 'gemini-2.5-pro' directly in a minimal script.

        const testModelName = 'gemini-2.5-pro';
        console.log(`Testing model: ${testModelName}`);
        const testModel = genAI.getGenerativeModel({ model: testModelName });
        const result = await testModel.generateContentStream('Hello');

        console.log('Stream started...');
        for await (const chunk of result.stream) {
            process.stdout.write(chunk.text());
        }
        console.log('\nStream complete.');
    } catch (error) {
        console.error('Error testing gemini-2.5-pro:', error.message);

        // Try fallback to known model
        console.log('Testing fallback: gemini-1.5-flash');
        try {
            const fallback = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
            const result = await fallback.generateContent('Hello');
            console.log('Success with gemini-1.5-flash!', await result.response.text());
        } catch (e) {
            console.error('Error with fallback gemini-1.5-flash:', e.message);
        }
    }
}

listModels();
