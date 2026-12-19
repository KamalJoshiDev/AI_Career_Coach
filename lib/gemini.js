import { GoogleGenerativeAI } from "@google/generative-ai";
import { generateValidatedJson } from "./ai-json";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Tried in order: if one is overloaded or retired, the next is used
const MODELS = [
  "gemini-3.5-flash-lite",
  "gemini-3.1-flash-lite",
  "gemini-3.5-flash",
];
const FALLBACK_STATUSES = [404, 429, 500, 503];
const ROUNDS = 2;

export const model = {
  async generateContent(prompt) {
    let lastError;

    for (let round = 0; round < ROUNDS; round++) {
      if (round > 0) await new Promise((resolve) => setTimeout(resolve, 2000));

      for (const name of MODELS) {
        try {
          return await genAI
            .getGenerativeModel({ model: name })
            .generateContent(prompt);
        } catch (error) {
          if (!FALLBACK_STATUSES.includes(error.status)) throw error;
          console.warn(`Gemini model ${name} failed with ${error.status}`);
          lastError = error;
        }
      }
    }

    throw lastError;
  },
};

// Generates a reply, parses it as JSON and checks it against a zod schema
// (retries once on an invalid reply).
export function generateJson(prompt, schema) {
  return generateValidatedJson(
    async (p) => (await model.generateContent(p)).response.text(),
    prompt,
    schema
  );
}

// Streams a reply chunk by chunk (async generator). Falls back to the next
// model only before the first chunk arrives.
export async function* streamContent(prompt) {
  let lastError;

  for (const name of MODELS) {
    let started = false;
    try {
      const result = await genAI
        .getGenerativeModel({ model: name })
        .generateContentStream(prompt);

      for await (const chunk of result.stream) {
        started = true;
        yield chunk.text();
      }
      return;
    } catch (error) {
      // After text was already sent, switching model would repeat it
      if (started || !FALLBACK_STATUSES.includes(error.status)) throw error;
      console.warn(`Gemini model ${name} failed with ${error.status}`);
      lastError = error;
    }
  }

  throw lastError;
}
