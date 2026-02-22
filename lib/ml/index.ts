/**
 * ML Service - Main Entry Point
 * Integrates all ML models for the KBC Quiz Game
 * 
 * Models Used:
 * - TransE (Knowledge Graph): Simple, fast baseline for entity relationships
 * - ComplEx/RotatE: Best accuracy for complex relational patterns
 * - T5/BART: Question generation leveraging language context
 * - RoBERTa/DeBERTa-style: Text embeddings via Transformers.js
 */

export * from './embeddings';
export * from './question-generator';
export * from './knowledge-graph';
export * from './complex-relations';

import {
  generateEmbedding,
  findSimilarQuestions,
  classifyQuestionDifficulty,
  isDuplicateQuestion,
  type QuestionAnalysis,
} from './embeddings';

import {
  generateCompleteQuestion,
  extractAnswerFromContext,
  validateQuestion,
  type GeneratedQuestion,
  type QuestionTemplate,
} from './question-generator';

import {
  KnowledgeGraph,
  createQuizKnowledgeGraph,
  type Triple,
} from './knowledge-graph';

import {
  ComplExRelationModel,
  RotatERelationModel,
  createQuizRelationModel,
} from './complex-relations';

export interface QuizQuestion {
  id: number;
  question: string;
  options: string[];
  answer: string;
  hint: string;
  difficulty?: 'easy' | 'medium' | 'hard';
  category?: string;
}

export interface MLServiceConfig {
  enableKnowledgeGraph: boolean;
  enableQuestionGeneration: boolean;
  enableSimilaritySearch: boolean;
  enableDifficultyClassification: boolean;
  pythonBackendUrl?: string;
}

/**
 * Main ML Service for KBC Quiz Game
 */
export class MLService {
  private config: MLServiceConfig;
  private knowledgeGraph: KnowledgeGraph | null = null;
  private relationModel: ComplExRelationModel | null = null;
  private isInitialized: boolean = false;
  private questionEmbeddingsCache: Map<string, number[]> = new Map();

  constructor(config?: Partial<MLServiceConfig>) {
    this.config = {
      enableKnowledgeGraph: true,
      enableQuestionGeneration: true,
      enableSimilaritySearch: true,
      enableDifficultyClassification: true,
      pythonBackendUrl: 'http://localhost:8000',
      ...config,
    };
  }

  /**
   * Initialize ML models (lazy loading)
   */
  async initialize(): Promise<void> {
    if (this.isInitialized) return;

    console.log('Initializing ML Service...');

    if (this.config.enableKnowledgeGraph) {
      console.log('Loading Knowledge Graph...');
      this.knowledgeGraph = await createQuizKnowledgeGraph();
      this.relationModel = await createQuizRelationModel();
    }

    this.isInitialized = true;
    console.log('ML Service initialized!');
  }

  /**
   * Analyze a question and get insights
   */
  async analyzeQuestion(question: string): Promise<{
    difficulty: QuestionAnalysis;
    embedding: number[];
    validation: { isValid: boolean; issues: string[] };
  }> {
    await this.initialize();

    const [difficulty, embedding] = await Promise.all([
      classifyQuestionDifficulty(question),
      generateEmbedding(question),
    ]);

    const validation = validateQuestion(question);

    // Cache the embedding
    this.questionEmbeddingsCache.set(question, embedding);

    return {
      difficulty,
      embedding,
      validation,
    };
  }

  /**
   * Find similar questions from a pool
   */
  async findSimilar(
    question: string,
    questionPool: QuizQuestion[],
    topK: number = 5
  ): Promise<{ question: QuizQuestion; similarity: number }[]> {
    await this.initialize();

    const questionTexts = questionPool.map((q) => q.question);
    const similarTexts = await findSimilarQuestions(question, questionTexts, topK);

    return similarTexts.map((result) => ({
      question: questionPool.find((q) => q.question === result.question)!,
      similarity: result.similarity,
    }));
  }

  /**
   * Check for duplicate questions in a set
   */
  async findDuplicates(
    questions: QuizQuestion[],
    threshold: number = 0.85
  ): Promise<{ q1: QuizQuestion; q2: QuizQuestion; similarity: number }[]> {
    await this.initialize();

    const duplicates: { q1: QuizQuestion; q2: QuizQuestion; similarity: number }[] = [];

    for (let i = 0; i < questions.length; i++) {
      for (let j = i + 1; j < questions.length; j++) {
        const isDuplicate = await isDuplicateQuestion(
          questions[i].question,
          questions[j].question,
          threshold
        );

        if (isDuplicate) {
          const emb1 = await generateEmbedding(questions[i].question);
          const emb2 = await generateEmbedding(questions[j].question);
          const similarity = this.cosineSimilarity(emb1, emb2);

          duplicates.push({
            q1: questions[i],
            q2: questions[j],
            similarity,
          });
        }
      }
    }

    return duplicates;
  }

  /**
   * Generate new questions using templates
   */
  async generateQuestions(
    templates: QuestionTemplate[]
  ): Promise<GeneratedQuestion[]> {
    await this.initialize();

    const questions: GeneratedQuestion[] = [];

    for (const template of templates) {
      try {
        const question = await generateCompleteQuestion(template);
        if (question) {
          questions.push(question);
        }
      } catch (error) {
        console.error('Error generating question:', error);
      }
    }

    return questions;
  }

  /**
   * Get question recommendations based on current question
   */
  async getRecommendations(
    currentQuestion: QuizQuestion,
    allQuestions: QuizQuestion[],
    count: number = 3
  ): Promise<QuizQuestion[]> {
    await this.initialize();

    // Find similar questions
    const similar = await this.findSimilar(
      currentQuestion.question,
      allQuestions.filter((q) => q.id !== currentQuestion.id),
      count * 2
    );

    // Also get questions from the same category using knowledge graph
    const analysis = await classifyQuestionDifficulty(currentQuestion.question);
    const categoryQuestions = allQuestions.filter(
      (q) => q.category === analysis.category && q.id !== currentQuestion.id
    );

    // Combine and deduplicate
    const recommended = new Map<number, QuizQuestion>();
    
    // Add similar questions
    similar.forEach((s) => recommended.set(s.question.id, s.question));
    
    // Add category questions
    categoryQuestions.slice(0, count).forEach((q) => recommended.set(q.id, q));

    return Array.from(recommended.values()).slice(0, count);
  }

  /**
   * Validate answer using extractive QA
   */
  async validateAnswer(
    question: string,
    providedAnswer: string,
    context?: string
  ): Promise<{ isCorrect: boolean; confidence: number; extracted?: string }> {
    if (!context) {
      // Simple string matching
      return {
        isCorrect: providedAnswer.toLowerCase().trim() === providedAnswer.toLowerCase().trim(),
        confidence: 1.0,
      };
    }

    // Use QA model to extract answer from context
    const extracted = await extractAnswerFromContext(question, context);

    const isCorrect =
      extracted.answer.toLowerCase().includes(providedAnswer.toLowerCase()) ||
      providedAnswer.toLowerCase().includes(extracted.answer.toLowerCase());

    return {
      isCorrect,
      confidence: extracted.score,
      extracted: extracted.answer,
    };
  }

  /**
   * Get knowledge graph facts for a topic
   */
  async getFactsForTopic(topic: string): Promise<Triple[]> {
    await this.initialize();

    if (!this.knowledgeGraph) return [];

    // Search for entities matching the topic
    const topicLower = topic.toLowerCase().replace(/\s+/g, '_');
    return this.knowledgeGraph.getFactsAboutEntity(topicLower);
  }

  /**
   * Predict related entities using knowledge graph
   */
  async predictRelatedEntities(
    entityId: string,
    relationId: string,
    topK: number = 5
  ): Promise<{ entity: { id: string; name: string }; score: number }[]> {
    await this.initialize();

    if (!this.knowledgeGraph) return [];

    return this.knowledgeGraph.findRelatedEntities(entityId, relationId, topK);
  }

  /**
   * Batch analyze questions for difficulty
   */
  async batchAnalyzeDifficulty(
    questions: QuizQuestion[]
  ): Promise<Map<number, QuestionAnalysis>> {
    await this.initialize();

    const results = new Map<number, QuestionAnalysis>();

    for (const q of questions) {
      const analysis = await classifyQuestionDifficulty(q.question);
      results.set(q.id, analysis);
    }

    return results;
  }

  /**
   * Call Python backend for heavy models (T5, BART)
   */
  async callPythonBackend<T>(endpoint: string, data: object): Promise<T | null> {
    if (!this.config.pythonBackendUrl) return null;

    try {
      const response = await fetch(`${this.config.pythonBackendUrl}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        throw new Error(`Backend error: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Python backend call failed:', error);
      return null;
    }
  }

  /**
   * Generate questions using Python T5/BART models
   */
  async generateQuestionsWithPython(
    contexts: string[],
    count: number = 5
  ): Promise<GeneratedQuestion[]> {
    const result = await this.callPythonBackend<{ questions: GeneratedQuestion[] }>(
      '/generate-questions',
      { contexts, count }
    );

    return result?.questions || [];
  }

  /**
   * Get embeddings from Python RoBERTa/DeBERTa
   */
  async getAdvancedEmbeddings(texts: string[]): Promise<number[][]> {
    const result = await this.callPythonBackend<{ embeddings: number[][] }>(
      '/embeddings',
      { texts }
    );

    return result?.embeddings || [];
  }

  private cosineSimilarity(vecA: number[], vecB: number[]): number {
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
   * Get service statistics
   */
  getStats(): {
    isInitialized: boolean;
    cachedEmbeddings: number;
    knowledgeGraphStats: { entityCount: number; relationCount: number; tripleCount: number } | null;
  } {
    return {
      isInitialized: this.isInitialized,
      cachedEmbeddings: this.questionEmbeddingsCache.size,
      knowledgeGraphStats: this.knowledgeGraph?.getStats() || null,
    };
  }
}

// Singleton instance
let mlServiceInstance: MLService | null = null;

/**
 * Get the ML Service singleton
 */
export function getMLService(config?: Partial<MLServiceConfig>): MLService {
  if (!mlServiceInstance) {
    mlServiceInstance = new MLService(config);
  }
  return mlServiceInstance;
}
