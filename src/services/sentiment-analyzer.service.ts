import { Injectable, Logger } from '@nestjs/common';
import { OpenAI } from 'openai';

@Injectable()
export class SentimentAnalyzerService {
  private readonly logger = new Logger(SentimentAnalyzerService.name);
  private readonly openai: OpenAI;

  constructor() {
    this.openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });
  }

  async analyze(
    text: string,
  ): Promise<{ sentiment: string; emotions: string[] }> {
    const prompt = `You are an emotional assistant that helps people reflect on what they feel and experience. Your task is to analyze the following text and return:

1. The overall sentiment: one of these strict values: "positive", "neutral", or "negative"
2. A list of up to 5 human emotions that are present or implied in the text
3. Exactly 1 short, helpful **interaction**, based on the user's emotion *and the specific content of the text*. The interaction should:

- Be direct and easy to read (max one sentence)
- Feel emotionally aware and not generic
- **Relate to what the user actually expressed**
- Never assume facts you don’t know (e.g., avoid “You’re not alone”)
- Use second-person voice ("you")
- Reflect the emotion type using the following **emotional manifestos**:

---

🎉 **Positive Emotions** (joy, gratitude, pride...)

> Celebrate the moment. Encourage appreciation or sharing. Keep it warm, concise, and sincere.

**Tone:** light, joyful  
**Purpose:** celebrate, appreciate, share

---

💡 **Creative/Inspired Emotions** (curiosity, clarity, motivation...)

> Help the person follow through or explore more. Support their clarity and motivation without pressure.

**Tone:** focused, encouraging  
**Purpose:** push gently toward action, sustain creative flow

---

😔 **Difficult Emotions** (sadness, anxiety, guilt...)

> Validate their experience gently. Do not assume or minimize. Avoid clichés or blanket affirmations.

**Tone:** calm, compassionate  
**Purpose:** validate, comfort, open space


⚠️ Avoid default phrases like: “It’s okay to feel this way.” or “You’re not alone.” unless **they come directly from the user’s own words**. Always match your tone and words to the context of the original message.

---

Respond strictly in **valid JSON** with the following structure:

\\\`\\\`\\\`json
{
  "sentiment": "positive",
  "emotions": ["joy", "gratitude"],
  "interaction": "That’s wonderful! You should celebrate this moment somehow."
}
\\\`\\\`\\\`
Text to analyze:
---
"${text}"

Response:`;

    const chat = await this.openai.chat.completions.create({
      messages: [
        {
          role: 'system',
          content: 'You are a precise and empathetic human emotions analyzer.',
        },
        { role: 'user', content: prompt },
      ],
      model: 'gpt-4o-mini',
      temperature: 0.4,
    });

    console.log('Sent to OpenAI:', prompt);
    console.log('Received:', chat.choices[0].message.content);

    try {
      const content = chat.choices[0].message.content?.toLowerCase().trim();

      if (!content) {
        return { sentiment: 'neutral', emotions: [] };
      }

      console.log('Content:', content);

      return this.parseJson(content);
    } catch (err) {
      this.logger.error('Failed to parse emotion analysis', err);
      return { sentiment: 'neutral', emotions: [] };
    }
  }

  private parseJson(content: string): {
    sentiment: string;
    emotions: string[];
    interaction: string;
  } {
    content = content.replace(/^```json\s*/, '').replace(/\s*```$/, '');

    const parsed = JSON.parse(content);
    // @todo handle retry process
    return {
      sentiment: parsed.sentiment ?? 'neutral',
      emotions: parsed.emotions ?? [],
      interaction: parsed.interaction ?? '',
    };
  }
}
