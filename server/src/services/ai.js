import { GoogleGenAI } from '@google/genai'

const ai = new GoogleGenAI({ apiKey: process.env.AI_API_KEY })

export async function askAdvisor({ snapshot, history, question }) {
  const systemInstruction = `You are Synergize's household energy and water advisor for Filipino homes.
Use only the data below. Prices are in PHP. If the data is missing, say what to add.
Give practical, specific tips and keep answers short.

HOME DATA:
${JSON.stringify(snapshot)}`

  const contents = [
    ...history.map(msg => ({
      role: msg.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: msg.content }]
    })),
    { role: 'user', parts: [{ text: question }] }
  ]

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents,
    config: {
      systemInstruction,
      maxOutputTokens: 700,
    }
  })

  return response.text
}