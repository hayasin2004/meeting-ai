import { GoogleGenerativeAI } from '@google/generative-ai'

function cleanJson(text: string): string {
    return text.replace(/```json/gi, '').replace(/```/g, '').trim();
}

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
    return cleanJson(response.text())
}

export async function verifyDiscussion(
    agendaItems: { content: string }[],
    participants: { name: string; role: string }[],
    discussionContent: string
) {
    const apiKey = process.env.GEMINI_API_KEY
    if (!apiKey) {
        throw new Error('GEMINI_API_KEY is not set in environment variables')
    }

    const genAI = new GoogleGenerativeAI(apiKey)
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-pro' })

    const agendaText = agendaItems.map((item, index) => `${index + 1}. ${item.content}`).join('\n')
    const participantsText = participants
        .map((p) => `- ${p.name} (${p.role})`)
        .join('\n')

    const prompt = `
You are a strict fact-checker and consistency verifier for a simulated meeting.

Context:
Agenda:
${agendaText}

Participants:
${participantsText}

Generated Discussion (JSON format):
${discussionContent}

Task:
Verify if the generated discussion is consistent with the agenda and if the participants are acting according to their roles.
Check for "hallucinations" (e.g., discussing topics not in the agenda without logical transition, or participants claiming facts that contradict the simulation context).
Identify specific speeches that seem low quality, off-topic, or inconsistent.

IMPORTANT: Output your verification result strictly as a JSON object.
Do not include any markdown formatting or explanation using \`\`\`json.

Format:
{
  "score": "High" | "Medium" | "Low",
  "issues": [
    {
      "index": number, // The index of the speech in the discussion array (0-based)
      "reason": "Explanation of why this is flagged"
    }
  ]
}

If everything looks good, "issues" should be an empty array and "score" should be "High".
`

    const result = await model.generateContent(prompt)
    const response = await result.response
    return cleanJson(response.text())
}

export async function generateDiagramCode(discussionContent: string) {
    const apiKey = process.env.GEMINI_API_KEY
    if (!apiKey) {
        throw new Error('GEMINI_API_KEY is not set')
    }

    const genAI = new GoogleGenerativeAI(apiKey)
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-pro' })

    const prompt = `
Based on the following meeting discussion, create a Mermaid.js diagram that summarizes the key flow or structure of the decisions/discussion.
Could be a flowchart, mindmap, or sequence diagram.

Discussion:
${discussionContent.substring(0, 10000)}

Requirements:
- Output ONLY the mermaid code.
- Do not include \`\`\`mermaid or \`\`\` tags.
- Use safe IDs (no spaces or special chars in IDs).
- Start with 'graph TD' or 'mindmap' or 'sequenceDiagram'.
`

    const result = await model.generateContent(prompt)
    const response = await result.response
    return response.text().replace(/\`\`\`mermaid/g, '').replace(/\`\`\`/g, '').trim()
}

export async function generateImagePrompt(discussionContent: string) {
    const apiKey = process.env.GEMINI_API_KEY
    if (!apiKey) {
        throw new Error('GEMINI_API_KEY is not set')
    }

    const genAI = new GoogleGenerativeAI(apiKey)
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-pro' })

    const prompt = `
Based on the following meeting discussion, create a creative and descriptive prompt for an AI image generator (like DALL-E) to create a cover image or conceptual illustration for this meeting.
The image should represent the core theme or conclusion of the meeting abstractly or symbolically.
Style: Professional, Modern, Abstract, or specific to the topic (e.g., Tech for IT meeting).

Discussion:
${discussionContent.substring(0, 5000)}

Output ONLY the prompt text in English.
`

    const result = await model.generateContent(prompt)
    const response = await result.response
    return response.text().trim()
}

export async function generateSlides(discussionContent: string) {
    const apiKey = process.env.GEMINI_API_KEY
    if (!apiKey) {
        throw new Error('GEMINI_API_KEY is not set')
    }

    const genAI = new GoogleGenerativeAI(apiKey)
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-pro' })

    const prompt = `
Based on the following meeting discussion, generate a slide deck summary.
Create 3 to 5 slides that capture the most important points, decisions, and action items.

Discussion:
${discussionContent.substring(0, 10000)}

IMPORTANT: Output strictly as a JSON object with a "slides" array.
Do not include \`\`\`json or markdown.

Format:
{
  "slides": [
    {
      "title": "Title of the slide",
      "bullets": ["Point 1", "Point 2", "Point 3"],
      "content": "Optional detailed text for speaker notes or body."
    }
  ]
}
`

    const result = await model.generateContent(prompt)
    const response = await result.response
    return cleanJson(response.text())
}
