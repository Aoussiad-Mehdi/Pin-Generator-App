import OpenAI from 'openai';

export async function summarizeArticle(content: string, client: OpenAI): Promise<string> {
  const response = await client.responses.create({
    model: 'gpt-4.1-mini',
    input: [
      {
        role: 'system',
        content:
          'Summarize the provided blog article for downstream Pinterest pin generation. Focus on key ideas, audience, outcomes, and practical takeaways in 5-8 concise bullet points.'
      },
      {
        role: 'user',
        content: content.slice(0, 12000)
      }
    ]
  });

  return response.output_text.trim();
}
