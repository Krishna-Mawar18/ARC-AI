import { ChatGroq } from '@langchain/groq'

const apiKey = process.env.GROQ_API_KEY!

export function getGroqModel() {
  return new ChatGroq({
    apiKey,
    model: 'qwen/qwen3-32b',
    temperature: 0.7,
    streaming: true,
  })
}
