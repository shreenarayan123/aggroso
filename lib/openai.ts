import OpenAI from 'openai';

const globalForOpenAI = globalThis as unknown as {
  openai: OpenAI | undefined;
};

export const openai = globalForOpenAI.openai ?? new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

if (process.env.NODE_ENV !== 'production') globalForOpenAI.openai = openai;

const STEP_PROMPTS: Record<string, string> = {
  'clean-text': `You are a text cleaning assistant. Clean the following text by:
- Removing extra whitespace and blank lines
- Fixing obvious typos
- Removing special characters that don't add meaning
- Normalizing punctuation
Return ONLY the cleaned text, nothing else.`,

  'summarize': `You are a summarization assistant. Provide a clear, concise summary of the following text.
The summary should capture all key information in 2-4 sentences.
Return ONLY the summary, nothing else.`,

  'extract-key-points': `You are a key points extraction assistant. Extract the main key points from the following text.
Format each key point as a bullet point starting with "•".
Extract 3-7 key points. Return ONLY the bullet points, nothing else.`,

  'tag-category': `You are a text classification assistant. Analyze the following text and assign it to one or more of these categories:
Business, Technology, Science, Health, Education, Entertainment, Sports, Politics, Environment, Finance, Lifestyle, Other.
Return the categories as a comma-separated list prefixed with "Categories: ". Nothing else.`,
};

export async function processStepWithLLM(stepType: string, input: string): Promise<string> {
  const systemPrompt = STEP_PROMPTS[stepType];

  if (!systemPrompt) {
    throw new Error(`Unknown step type: ${stepType}`);
  }

  const response = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: input },
    ],
    max_tokens: 1024,
    temperature: 0.3,
  });

  const result = response.choices[0]?.message?.content;
  if (!result) {
    throw new Error('No response from LLM');
  }

  return result.trim();
}
