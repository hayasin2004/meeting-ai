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
- Start with 'graph TD' or 'mindmap' or 'sequenceDiagram'.

CRITICAL SYNTAX RULES:
1. Node IDs must be alphanumeric only (e.g., A, B, Node1, Start, End). NO spaces, NO special characters.
2. Node labels (text) containing Japanese, parentheses (), brackets [], or special characters MUST be wrapped in double quotes "".
3. Example CORRECT syntax:
   - A["夏派(冬実の意見)"]
   - B["ProSummer: 賛成"]
   - Start["開始"] --> End["終了"]
4. Example INCORRECT syntax (DO NOT USE):
   - A[夏派(冬実の意見)]  ❌ Missing quotes around Japanese text with parentheses
   - ProSummer[夏派]  ❌ Node ID contains non-alphanumeric characters
5. Always use this pattern: NodeID["Label Text"]

Follow these rules strictly to avoid parse errors.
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
    You are a top-tier business consultant creating a high-impact presentation deck based on a meeting transcript.
    Your goal is to synthesize the meeting discussion into a professional, insightful, and visually structured presentation.

    Discussion content:
    ${discussionContent.substring(0, 15000)}

    **Instructions:**
    1.  **Language**: The output MUST be in **Japanese** (日本語). Do NOT use English unless it is a specific technical term.
    2.  **Analyze, Don't Just Summarize**: Extract core conflicts, consensus points, strategic implications, and actionable next steps.
    3.  **Structured Narrative**: Create a logical flow: Executive Summary -> Context/Problem -> Key Debate Points -> Decisions/Consensus -> Action Plan.
    4.  **Slide Variety & Constraints**:
        -   \`title\`: The main cover slide.
        -   \`content\`: Standard slide with a title and bullet points (3-5 items).
        -   \`split\`: A slide comparing two sides (e.g., Pros vs Cons, Idea A vs Idea B).
        -   \`quote\`: A slide highlighting a powerful key insight. **MAX 40 characters**.
        -   \`stat\`: A slide focusing on a key number or ONE word. **MAX 10 characters** (e.g., "150% Growth", "Unanimous"). NEVER long sentences.
    5.  **Professional Tone**: Use authoritative, direct business Japanese. Avoid generic AI phrases.

    **JSON Output Format (Strict constraints):**
    Return a SINGLE JSON Object with a "slides" array.
    Do not include markdown formatting (\`\`\`json).

    Schema:
    {
      "slides": [
        {
          "type": "title",
          "title": "Creating Value in Q3",
          "subtitle": "Strategic Review Meeting",
           "content": "2024-10-25 / Participants: Alice, Bob"
        },
        {
          "type": "content",
          "title": "Market Analysis",
          "bullets": [
             "Competitor A is gaining traction in the mid-market sector.",
             "Our user retention has dropped by 5% due to UI complexity."
          ]
        },
        {
          "type": "split",
          "title": "Proposed Solutions Comparison",
          "leftTitle": "Option A: Aggressive Growth",
          "left": ["High risk, high reward", "Requires 2M investment"],
          "rightTitle": "Option B: Organic Stability",
          "right": ["Low risk, steady growth", "No extra budget needed"]
        },
        {
          "type": "stat",
          "title": "Key Metric",
          "content": "30% Increase",
          "subtitle": "In User Retention"
        }
      ]
    }
    `

    const result = await model.generateContent(prompt)
    const response = await result.response
    return cleanJson(response.text())
}
