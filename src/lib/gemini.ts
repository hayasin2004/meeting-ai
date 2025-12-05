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

IMPORTANT: Output the result strictly as a JSON array of objects.
Do not include any markdown formatting (like \`\`\`json) or explanation around the JSON.
The output must be parseable by JSON.parse().
Each object should have:
- "speaker": The name of the speaker.
- "content": The content of their speech.
- "type": "speech" for normal discussion, "summary" for the final summary.

Example format:
[
  { "speaker": "Participant A", "content": "I think...", "type": "speech" },
  { "speaker": "Summary", "content": "In conclusion...", "type": "summary" }
]
`

    const result = await model.generateContent(prompt)
    const response = await result.response
    return response.text()
}
