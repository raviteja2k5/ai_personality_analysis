import { GoogleGenAI } from '@google/genai';
import { QdrantClient } from '@qdrant/js-client-rest';
import { v4 as uuidv4 } from 'uuid';
import dotenv from 'dotenv';

dotenv.config();

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY as string });
const qdrant = new QdrantClient({
  url: process.env.QDRANT_URL,
  apiKey: process.env.QDRANT_API_KEY,
});

export const getEmbedding = async (text: string): Promise<number[]> => {
  const result = await ai.models.embedContent({
    model: 'gemini-embedding-001',
    contents: text,
  });
  return result.embeddings[0].values;
};

export const createCollectionIfNotExists = async (collectionName: string, vectorSize: number) => {
  try {
    const response = await qdrant.getCollections();
    const exists = response.collections.some((c) => c.name === collectionName);
    if (!exists) {
      await qdrant.createCollection(collectionName, {
        vectors: {
          size: vectorSize,
          distance: 'Cosine',
        },
      });
    }
  } catch (error) {
    console.error('Error creating collection:', error);
  }
};

export const storeChunksInQdrant = async (collectionName: string, chunks: string[]) => {
  const sampleVector = await getEmbedding(chunks[0]);
  await createCollectionIfNotExists(collectionName, sampleVector.length);

  const points = [];
  for (const chunk of chunks) {
    const vector = await getEmbedding(chunk);
    points.push({
      id: uuidv4(),
      vector: vector,
      payload: { text: chunk },
    });
  }

  await qdrant.upsert(collectionName, {
    wait: true,
    points: points,
  });
};

export const queryRAG = async (collectionName: string, question: string) => {
  const queryVector = await getEmbedding(question);

  const results = await qdrant.search(collectionName, {
    vector: queryVector,
    limit: 5,
    with_payload: true,
  });

  const context = results.map((r) => r.payload?.text).join('\n');

  const prompt = `
You are an expert reasoning and personality analysis system.
Analyze ONLY the information present in the retrieved document context.

Question:
${question}

Document Context:
${context}

Perform the following tasks:
1. Extract all positive traits.
2. Extract all negative traits.
3. Provide evidence for each trait by citing the exact sentence or fact from the document.
4. Analyze the impact of each positive and negative trait.
5. Compare strengths and weaknesses.
6. Explain your reasoning step-by-step before reaching a conclusion.
7. Assign a score from 0 to 10.
8. Give a final verdict.

Output Format:
## Positive Traits
- Trait | Evidence | Impact

## Negative Traits
- Trait | Evidence | Impact

## Reasoning Process
Step 1: ...

## Strength vs Weakness Analysis

## Score
X/10

## Verdict

## Confidence

Rules:
- Use only the provided document.
- Do not hallucinate.
- Every conclusion must be supported by evidence.
- Clearly explain WHY the verdict was chosen.
`;

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: prompt,
  });

  return response.text;
};
