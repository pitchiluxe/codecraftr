import OpenAI from 'openai';

export const ai = new OpenAI({
  baseURL:  process.env.ANTHROPIC_BASE_URL ?? 'https://openrouter.ai/api/v1',
  apiKey:   process.env.ANTHROPIC_AUTH_TOKEN ?? process.env.ANTHROPIC_API_KEY ?? '',
  defaultHeaders: {
    'HTTP-Referer': 'https://codecraftr.dev',
    'X-Title':      'CodeCraftr',
  },
});

export const MODEL = process.env.ANTHROPIC_MODEL ?? 'openai/gpt-4o';
