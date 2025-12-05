import { GoogleGenerativeAI } from '@google/generative-ai'
import OpenAI from 'openai'

// Interface for standardized mult-model result
export interface ModelResult {
    modelName: string
    content: string
    status: 'success' | 'skipped' | 'error'
    error?: string
}

export async function runMultiModelDiscussion(
    context: {
        title: string
        format: string
        agendaItems: { content: string }[]
        participants: { name: string; role: string; personality: string | null }[]
    }
): Promise<ModelResult[]> {
    const results: ModelResult[] = []

    // 1. Google Gemini (Should always be available as it's the primary model)
    try {
        const geminiResult = await runGemini(context)
        results.push({ modelName: 'Gemini 1.5 Flash', content: geminiResult, status: 'success' })
    } catch (e: any) {
        results.push({ modelName: 'Gemini 1.5 Flash', content: '', status: 'error', error: e.message })
    }

    // 2. OpenAI GPT-4o (Check API Key)
    if (process.env.OPENAI_API_KEY) {
        try {
            const openaiResult = await runOpenAI(context)
            results.push({ modelName: 'GPT-4o', content: openaiResult, status: 'success' })
        } catch (e: any) {
            results.push({ modelName: 'GPT-4o', content: '', status: 'error', error: e.message })
        }
    } else {
        results.push({ modelName: 'GPT-4o', content: 'API Key not configured', status: 'skipped' })
    }

    // 3. Anthropic Claude (Check API Key - Placeholder for now)
    // Note: 'anthropic-sdk' is not installed yet, so we will skip or mock if key exists but sdk missing.
    // implementing a mock check for now.
    if (process.env.ANTHROPIC_API_KEY) {
        // Placeholder implementation
        results.push({ modelName: 'Claude 3.5 Sonnet', content: 'Anthropic SDK not installed yet.', status: 'skipped' })
    } else {
        results.push({ modelName: 'Claude 3.5 Sonnet', content: 'API Key not configured', status: 'skipped' })
    }

    return results
}

async function runGemini(context: any): Promise<string> {
    const apiKey = process.env.GEMINI_API_KEY
    if (!apiKey) throw new Error('GEMINI_API_KEY not set')

    const genAI = new GoogleGenerativeAI(apiKey)
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' })

    const prompt = `Simulate a meeting discussion based on the following context.
    Title: ${context.title}
    Format: ${context.format}
    Agenda: ${context.agendaItems.map((i: any) => i.content).join(', ')}
    Participants: ${context.participants.map((p: any) => `${p.name} (${p.role})`).join(', ')}
    
    Provide a realistic dialogue script.`

    const result = await model.generateContent(prompt)
    return result.response.text()
}

async function runOpenAI(context: any): Promise<string> {
    const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })

    const prompt = `Simulate a meeting discussion based on the following context.
    Title: ${context.title}
    Format: ${context.format}
    Agenda: ${context.agendaItems.map((i: any) => i.content).join(', ')}
    Participants: ${context.participants.map((p: any) => `${p.name} (${p.role})`).join(', ')}
    
    Provide a realistic dialogue script.`

    const completion = await openai.chat.completions.create({
        messages: [{ role: 'user', content: prompt }],
        model: 'gpt-4o',
    })

    return completion.choices[0].message.content || ''
}
