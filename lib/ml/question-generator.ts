/**
 * Question Generation Service
 * Uses T5/BART-style models for generating quiz questions
 * Leverages language context for natural question generation
 */

import { pipeline, env } from '@xenova/transformers';

// Configure environment
env.allowLocalModels = true;
env.useBrowserCache = true;

// Singleton instances
let textGenerationPipeline: any = null;
let text2textPipeline: any = null;
let qaExtractorPipeline: any = null;

// Models for different tasks
const TEXT_GEN_MODEL = 'Xenova/LaMini-Flan-T5-248M'; // T5-based for text generation
const QA_MODEL = 'Xenova/distilbert-base-cased-distilled-squad';
const SUMMARIZER_MODEL = 'Xenova/distilbart-cnn-6-6'; // BART-based for summarization

export interface GeneratedQuestion {
  question: string;
  options: string[];
  answer: string;
  hint: string;
  category: string;
  difficulty: 'easy' | 'medium' | 'hard';
}

export interface QuestionTemplate {
  topic: string;
  context: string;
  difficulty: 'easy' | 'medium' | 'hard';
}

/**
 * Initialize T5 text generation pipeline
 */
async function getTextGenerationPipeline() {
  if (!textGenerationPipeline) {
    console.log('Loading T5 text generation model...');
    textGenerationPipeline = await pipeline('text2text-generation', TEXT_GEN_MODEL, {
      quantized: true,
    });
    console.log('T5 model loaded!');
  }
  return textGenerationPipeline;
}

/**
 * Initialize QA extraction pipeline
 */
async function getQAExtractionPipeline() {
  if (!qaExtractorPipeline) {
    console.log('Loading QA extraction model...');
    qaExtractorPipeline = await pipeline('question-answering', QA_MODEL, {
      quantized: true,
    });
    console.log('QA model loaded!');
  }
  return qaExtractorPipeline;
}

/**
 * Generate a question from a given context/topic using T5
 */
export async function generateQuestionFromContext(
  context: string,
  topic: string
): Promise<string> {
  const generator = await getTextGenerationPipeline();
  
  const prompt = `Generate a quiz question about ${topic}: ${context}`;
  const result = await generator(prompt, {
    max_new_tokens: 100,
    temperature: 0.7,
    do_sample: true,
  });
  
  return result[0].generated_text;
}

/**
 * Extract answer from context for a given question (for validation)
 */
export async function extractAnswerFromContext(
  question: string,
  context: string
): Promise<{ answer: string; score: number }> {
  const qa = await getQAExtractionPipeline();
  
  const result = await qa(question, context);
  
  return {
    answer: result.answer,
    score: result.score,
  };
}

/**
 * Generate distractor options for multiple choice questions
 * Uses semantic similarity to create plausible wrong answers
 */
export async function generateDistractors(
  correctAnswer: string,
  category: string,
  count: number = 3
): Promise<string[]> {
  const generator = await getTextGenerationPipeline();
  
  const prompt = `Generate ${count} plausible but incorrect alternatives to "${correctAnswer}" in the category of ${category}. List them separated by commas:`;
  
  const result = await generator(prompt, {
    max_new_tokens: 100,
    temperature: 0.8,
    do_sample: true,
  });
  
  const generated = result[0].generated_text;
  const distractors = generated
    .split(',')
    .map((d: string) => d.trim())
    .filter((d: string) => d && d.toLowerCase() !== correctAnswer.toLowerCase())
    .slice(0, count);
  
  return distractors;
}

/**
 * Generate a hint for a question
 */
export async function generateHint(
  question: string,
  answer: string
): Promise<string> {
  const generator = await getTextGenerationPipeline();
  
  const prompt = `Generate a helpful hint for this quiz question without giving away the answer. Question: "${question}" Answer: "${answer}". Hint:`;
  
  const result = await generator(prompt, {
    max_new_tokens: 50,
    temperature: 0.6,
    do_sample: true,
  });
  
  return result[0].generated_text.trim();
}

/**
 * Validate if a question is well-formed
 */
export function validateQuestion(question: string): {
  isValid: boolean;
  issues: string[];
} {
  const issues: string[] = [];
  
  // Check question ends with ?
  if (!question.trim().endsWith('?')) {
    issues.push('Question should end with a question mark');
  }
  
  // Check minimum length
  if (question.split(/\s+/).length < 5) {
    issues.push('Question is too short');
  }
  
  // Check for question words
  const questionWords = /^(who|what|when|where|why|which|how|whose|whom|is|are|was|were|did|do|does|can|could|would|should)/i;
  if (!questionWords.test(question.trim())) {
    issues.push('Question should start with a question word');
  }
  
  return {
    isValid: issues.length === 0,
    issues,
  };
}

/**
 * Generate a complete quiz question with options and hint
 */
export async function generateCompleteQuestion(
  template: QuestionTemplate
): Promise<GeneratedQuestion | null> {
  try {
    // Generate the question
    const questionText = await generateQuestionFromContext(template.context, template.topic);
    
    // Validate the question
    const validation = validateQuestion(questionText);
    if (!validation.isValid) {
      console.warn('Generated question validation issues:', validation.issues);
    }
    
    // Extract or generate the answer
    const answerResult = await extractAnswerFromContext(questionText, template.context);
    const answer = answerResult.answer || template.topic;
    
    // Generate distractors (wrong options)
    const distractors = await generateDistractors(answer, template.topic);
    
    // Create shuffled options
    const options = [answer, ...distractors].sort(() => Math.random() - 0.5);
    
    // Generate hint
    const hint = await generateHint(questionText, answer);
    
    return {
      question: questionText,
      options,
      answer,
      hint,
      category: template.topic,
      difficulty: template.difficulty,
    };
  } catch (error) {
    console.error('Error generating question:', error);
    return null;
  }
}

/**
 * Batch generate questions from multiple templates
 */
export async function batchGenerateQuestions(
  templates: QuestionTemplate[]
): Promise<GeneratedQuestion[]> {
  const questions: GeneratedQuestion[] = [];
  
  for (const template of templates) {
    const question = await generateCompleteQuestion(template);
    if (question) {
      questions.push(question);
    }
  }
  
  return questions;
}

/**
 * Improve an existing question using AI
 */
export async function improveQuestion(
  originalQuestion: string,
  originalHint: string
): Promise<{ question: string; hint: string }> {
  const generator = await getTextGenerationPipeline();
  
  // Improve question clarity
  const questionPrompt = `Improve this quiz question for clarity and engagement: "${originalQuestion}"`;
  const improvedQuestion = await generator(questionPrompt, {
    max_new_tokens: 100,
    temperature: 0.5,
  });
  
  // Improve hint
  const hintPrompt = `Make this hint more helpful but not too revealing: "${originalHint}"`;
  const improvedHint = await generator(hintPrompt, {
    max_new_tokens: 50,
    temperature: 0.5,
  });
  
  return {
    question: improvedQuestion[0].generated_text || originalQuestion,
    hint: improvedHint[0].generated_text || originalHint,
  };
}
