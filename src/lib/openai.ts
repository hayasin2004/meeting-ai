import OpenAI from 'openai'

export async function generateImage(prompt: string) {
    const apiKey = process.env.OPENAI_API_KEY
    if (!apiKey) {
        console.warn('OPENAI_API_KEY is not set. Skipping image generation.')
        return null
    }

    const openai = new OpenAI({ apiKey })

    try {
        const response = await openai.images.generate({
            model: "dall-e-3",
            prompt: prompt,
            n: 1,
            size: "1024x1024",
            quality: "standard",
            response_format: "url",
        })

        return response.data?.[0]?.url
    } catch (error) {
        console.error('Error generating image:', error)
        return null
    }
}
