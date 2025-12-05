import { GoogleGenerativeAI } from '@google/generative-ai'

export async function generateDiscussion(
    title: string,
    format: string,
    agendaItems: { content: string }[],
    participants: { name: string; role: string; personality: string | null }[]
) {
    const apiKey = process.env.GEMINI_API_KEY
    if (!apiKey) {
        throw new Error('GEMINI_API_KEY is not set in environment variables')
    }

    const genAI = new GoogleGenerativeAI(apiKey)
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-pro' })

    const agendaText = agendaItems.map((item, index) => `${index + 1}. ${item.content}`).join('\n')
    const participantsText = participants
        .map((p) => `- ${p.name} (${p.role})${p.personality ? `: ${p.personality}` : ''}`)
        .join('\n')

    const prompt = `
You are facilitating a meeting titled "${title}".
Format: ${format}

Agenda:
${agendaText}

Participants:
${participantsText}

Please simulate a discussion among the participants based on the agenda.
Each participant should speak according to their role and personality.
The output should be a transcript of the discussion.
At the end, provide a summary of the decisions made or conclusions reached.
`

    const result = await model.generateContent(prompt)
    const response = await result.response
    return response.text()
}
