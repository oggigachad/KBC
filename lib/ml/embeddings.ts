/**
 * ML Embeddings Service using Transformers.js
 * Uses RoBERTa/DeBERTa-style models for text embeddings
 * Great for question similarity, difficulty assessment, and semantic search
 */

import { pipeline, env } from '@xenova/transformers';

// Configure Transformers.js
env.allowLocalModels = true;
env.useBrowserCache = true;

// Singleton instances for models
let embeddingPipeline: any = null;
let questionClassifier: any = null;
let sentimentPipeline: any = null;

// Model names
const EMBEDDING_MODEL = 'Xenova/all-MiniLM-L6-v2'; // Fast, good quality embeddings
const CLASSIFIER_MODEL = 'Xenova/distilbert-base-uncased-finetuned-sst-2-english';
const QA_MODEL = 'Xenova/distilbert-base-cased-distilled-squad';

export interface EmbeddingResult {
  text: string;
  embedding: number[];
}

export interface SimilarityResult {
  question1: string;
  question2: string;
  similarity: number;
}

export interface QuestionAnalysis {
  question: string;
  difficulty: 'easy' | 'medium' | 'hard';
  category: string;
  confidence: number;
}

/**
 * Initialize the embedding pipeline (lazy loading)
 */
async function getEmbeddingPipeline() {
  if (!embeddingPipeline) {
    console.log('Loading embedding model...');
    embeddingPipeline = await pipeline('feature-extraction', EMBEDDING_MODEL, {
      quantized: true, // Use quantized model for faster inference
    });
    console.log('Embedding model loaded!');
  }
  return embeddingPipeline;
}

/**
 * Initialize the classifier pipeline
 */
async function getClassifierPipeline() {
  if (!questionClassifier) {
    console.log('Loading classifier model...');
    questionClassifier = await pipeline('text-classification', CLASSIFIER_MODEL, {
      quantized: true,
    });
    console.log('Classifier model loaded!');
  }
  return questionClassifier;
}

/**
 * Generate embeddings for a text using RoBERTa-style model
 */
export async function generateEmbedding(text: string): Promise<number[]> {
  const extractor = await getEmbeddingPipeline();
  const output = await extractor(text, { pooling: 'mean', normalize: true });
  return Array.from(output.data);
}

/**
 * Generate embeddings for multiple texts in batch
 */
export async function generateBatchEmbeddings(texts: string[]): Promise<EmbeddingResult[]> {
  const extractor = await getEmbeddingPipeline();
  const results: EmbeddingResult[] = [];
  
  for (const text of texts) {
    const output = await extractor(text, { pooling: 'mean', normalize: true });
    results.push({
      text,
      embedding: Array.from(output.data),
    });
  }
  
  return results;
}

/**
 * Calculate cosine similarity between two vectors
 */
export function cosineSimilarity(vecA: number[], vecB: number[]): number {
  let dotProduct = 0;
  let normA = 0;
  let normB = 0;
  
  for (let i = 0; i < vecA.length; i++) {
    dotProduct += vecA[i] * vecB[i];
    normA += vecA[i] * vecA[i];
    normB += vecB[i] * vecB[i];
  }
  
  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}

/**
 * Find similar questions using embeddings (TransE-like similarity)
 */
export async function findSimilarQuestions(
  targetQuestion: string,
  questionPool: string[],
  topK: number = 5
): Promise<{ question: string; similarity: number }[]> {
  const targetEmbedding = await generateEmbedding(targetQuestion);
  const poolEmbeddings = await generateBatchEmbeddings(questionPool);
  
  const similarities = poolEmbeddings.map((item) => ({
    question: item.text,
    similarity: cosineSimilarity(targetEmbedding, item.embedding),
  }));
  
  // Sort by similarity (descending) and return top K
  return similarities
    .sort((a, b) => b.similarity - a.similarity)
    .slice(0, topK);
}

/**
 * Classify question difficulty based on text complexity
 */
export async function classifyQuestionDifficulty(question: string): Promise<QuestionAnalysis> {
  const classifier = await getClassifierPipeline();
  
  // Analyze question complexity factors
  const wordCount = question.split(/\s+/).length;
  const hasNumbers = /\d/.test(question);
  const hasTechnicalTerms = /\b(quantum|molecular|algorithm|theorem|paradox|hypothesis)\b/i.test(question);
  const hasSpecificDates = /\b\d{4}\b/.test(question);
  
  // Simple heuristic-based difficulty scoring
  let difficultyScore = 0;
  difficultyScore += Math.min(wordCount / 20, 1) * 30; // Word complexity
  difficultyScore += hasNumbers ? 10 : 0;
  difficultyScore += hasTechnicalTerms ? 30 : 0;
  difficultyScore += hasSpecificDates ? 20 : 0;
  
  // Category detection based on keywords
  const categories: Record<string, RegExp> = {
    'Science': /\b(planet|atom|molecule|physics|chemistry|biology|cell|DNA|evolution)\b/i,
    'History': /\b(war|century|king|queen|empire|ancient|medieval|independence|revolution)\b/i,
    'Geography': /\b(country|capital|river|mountain|ocean|continent|city|border)\b/i,
    'Literature': /\b(author|book|novel|poem|playwright|writer|wrote)\b/i,
    'Sports': /\b(game|player|team|championship|olympics|cricket|football|medal)\b/i,
    'Arts': /\b(paint|artist|music|sculpture|cinema|film|actor|director)\b/i,
    'General Knowledge': /./,
  };
  
  let detectedCategory = 'General Knowledge';
  for (const [category, pattern] of Object.entries(categories)) {
    if (pattern.test(question)) {
      detectedCategory = category;
      break;
    }
  }
  
  // Determine difficulty level
  let difficulty: 'easy' | 'medium' | 'hard';
  if (difficultyScore < 25) {
    difficulty = 'easy';
  } else if (difficultyScore < 50) {
    difficulty = 'medium';
  } else {
    difficulty = 'hard';
  }
  
  return {
    question,
    difficulty,
    category: detectedCategory,
    confidence: Math.min(difficultyScore / 100, 0.95),
  };
}

/**
 * Analyze a batch of questions
 */
export async function analyzeQuestionBatch(questions: string[]): Promise<QuestionAnalysis[]> {
  const results: QuestionAnalysis[] = [];
  
  for (const question of questions) {
    const analysis = await classifyQuestionDifficulty(question);
    results.push(analysis);
  }
  
  return results;
}

/**
 * Check if two questions are duplicates (high similarity)
 */
export async function isDuplicateQuestion(
  question1: string,
  question2: string,
  threshold: number = 0.85
): Promise<boolean> {
  const embedding1 = await generateEmbedding(question1);
  const embedding2 = await generateEmbedding(question2);
  const similarity = cosineSimilarity(embedding1, embedding2);
  
  return similarity >= threshold;
}

/**
 * Get question embedding cache key
 */
export function getEmbeddingCacheKey(question: string): string {
  return `emb_${Buffer.from(question).toString('base64').slice(0, 32)}`;
}
