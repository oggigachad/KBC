/**
 * Knowledge Graph Service using TransE-style embeddings
 * For modeling entity relationships in quiz questions
 * TransE: Simple, fast, good baseline for knowledge base completion
 */

import { generateEmbedding, cosineSimilarity } from './embeddings';

export interface Entity {
  id: string;
  name: string;
  type: 'person' | 'place' | 'thing' | 'event' | 'concept';
  embedding?: number[];
}

export interface Relation {
  id: string;
  name: string;
  embedding?: number[];
}

export interface Triple {
  head: Entity;
  relation: Relation;
  tail: Entity;
  confidence: number;
}

export interface KnowledgeGraphConfig {
  embeddingDim: number;
  margin: number;
  learningRate: number;
}

/**
 * TransE-style Knowledge Graph for quiz question understanding
 * Models relations as translations: head + relation ≈ tail
 */
export class KnowledgeGraph {
  private entities: Map<string, Entity> = new Map();
  private relations: Map<string, Relation> = new Map();
  private triples: Triple[] = [];
  private config: KnowledgeGraphConfig;

  constructor(config?: Partial<KnowledgeGraphConfig>) {
    this.config = {
      embeddingDim: 384, // MiniLM embedding dimension
      margin: 1.0,
      learningRate: 0.01,
      ...config,
    };
  }

  /**
   * Add an entity to the knowledge graph
   */
  async addEntity(entity: Omit<Entity, 'embedding'>): Promise<Entity> {
    const embedding = await generateEmbedding(entity.name);
    const fullEntity: Entity = { ...entity, embedding };
    this.entities.set(entity.id, fullEntity);
    return fullEntity;
  }

  /**
   * Add a relation type to the knowledge graph
   */
  async addRelation(relation: Omit<Relation, 'embedding'>): Promise<Relation> {
    const embedding = await generateEmbedding(relation.name);
    const fullRelation: Relation = { ...relation, embedding };
    this.relations.set(relation.id, fullRelation);
    return fullRelation;
  }

  /**
   * Add a triple (fact) to the knowledge graph
   */
  async addTriple(
    headId: string,
    relationId: string,
    tailId: string
  ): Promise<Triple | null> {
    const head = this.entities.get(headId);
    const relation = this.relations.get(relationId);
    const tail = this.entities.get(tailId);

    if (!head || !relation || !tail) {
      console.error('Entity or relation not found');
      return null;
    }

    // Calculate TransE score: ||head + relation - tail||
    const confidence = this.calculateTransEScore(head, relation, tail);

    const triple: Triple = { head, relation, tail, confidence };
    this.triples.push(triple);
    return triple;
  }

  /**
   * TransE scoring function: lower is better
   * Score = ||h + r - t||
   */
  private calculateTransEScore(
    head: Entity,
    relation: Relation,
    tail: Entity
  ): number {
    if (!head.embedding || !relation.embedding || !tail.embedding) {
      return 0;
    }

    // h + r - t should be close to zero for valid triples
    let sumSquared = 0;
    for (let i = 0; i < this.config.embeddingDim; i++) {
      const diff = head.embedding[i] + relation.embedding[i] - tail.embedding[i];
      sumSquared += diff * diff;
    }

    // Convert to confidence (higher is better)
    const distance = Math.sqrt(sumSquared);
    return Math.exp(-distance);
  }

  /**
   * Query the knowledge graph for facts about an entity
   */
  getFactsAboutEntity(entityId: string): Triple[] {
    return this.triples.filter(
      (t) => t.head.id === entityId || t.tail.id === entityId
    );
  }

  /**
   * Find related entities using TransE-style link prediction
   */
  async findRelatedEntities(
    entityId: string,
    relationId: string,
    topK: number = 5
  ): Promise<{ entity: Entity; score: number }[]> {
    const sourceEntity = this.entities.get(entityId);
    const relation = this.relations.get(relationId);

    if (!sourceEntity || !relation || !sourceEntity.embedding || !relation.embedding) {
      return [];
    }

    // Predict tail: t ≈ h + r
    const predictedEmbedding = sourceEntity.embedding.map(
      (val, i) => val + (relation.embedding?.[i] || 0)
    );

    // Find closest entities
    const candidates = Array.from(this.entities.values())
      .filter((e) => e.id !== entityId && e.embedding)
      .map((entity) => ({
        entity,
        score: cosineSimilarity(predictedEmbedding, entity.embedding!),
      }))
      .sort((a, b) => b.score - a.score)
      .slice(0, topK);

    return candidates;
  }

  /**
   * Generate a question from knowledge graph triples
   */
  generateQuestionFromTriple(triple: Triple): string {
    const templates: Record<string, string[]> = {
      'capital_of': [
        `What is the capital of ${triple.head.name}?`,
        `Which city is the capital of ${triple.head.name}?`,
      ],
      'born_in': [
        `Where was ${triple.head.name} born?`,
        `In which place was ${triple.head.name} born?`,
      ],
      'created_by': [
        `Who created ${triple.head.name}?`,
        `${triple.head.name} was created by whom?`,
      ],
      'written_by': [
        `Who wrote ${triple.head.name}?`,
        `${triple.head.name} was written by?`,
      ],
      'discovered_by': [
        `Who discovered ${triple.head.name}?`,
        `${triple.head.name} was discovered by whom?`,
      ],
      'located_in': [
        `Where is ${triple.head.name} located?`,
        `In which country/region is ${triple.head.name}?`,
      ],
      'founded_in': [
        `When was ${triple.head.name} founded?`,
        `In which year was ${triple.head.name} established?`,
      ],
    };

    const relationTemplates = templates[triple.relation.id] || [
      `What is the ${triple.relation.name} of ${triple.head.name}?`,
    ];

    return relationTemplates[Math.floor(Math.random() * relationTemplates.length)];
  }

  /**
   * Export knowledge graph to JSON
   */
  toJSON(): object {
    return {
      entities: Array.from(this.entities.values()).map(e => ({
        id: e.id,
        name: e.name,
        type: e.type,
      })),
      relations: Array.from(this.relations.values()).map(r => ({
        id: r.id,
        name: r.name,
      })),
      triples: this.triples.map(t => ({
        head: t.head.id,
        relation: t.relation.id,
        tail: t.tail.id,
        confidence: t.confidence,
      })),
    };
  }

  /**
   * Get statistics about the knowledge graph
   */
  getStats(): {
    entityCount: number;
    relationCount: number;
    tripleCount: number;
  } {
    return {
      entityCount: this.entities.size,
      relationCount: this.relations.size,
      tripleCount: this.triples.length,
    };
  }
}

/**
 * Create a pre-populated knowledge graph for quiz questions
 */
export async function createQuizKnowledgeGraph(): Promise<KnowledgeGraph> {
  const kg = new KnowledgeGraph();

  // Add common relations
  await kg.addRelation({ id: 'capital_of', name: 'capital of' });
  await kg.addRelation({ id: 'born_in', name: 'born in' });
  await kg.addRelation({ id: 'created_by', name: 'created by' });
  await kg.addRelation({ id: 'written_by', name: 'written by' });
  await kg.addRelation({ id: 'discovered_by', name: 'discovered by' });
  await kg.addRelation({ id: 'located_in', name: 'located in' });
  await kg.addRelation({ id: 'invented_by', name: 'invented by' });

  // Add some sample entities
  await kg.addEntity({ id: 'india', name: 'India', type: 'place' });
  await kg.addEntity({ id: 'new_delhi', name: 'New Delhi', type: 'place' });
  await kg.addEntity({ id: 'gandhi', name: 'Mahatma Gandhi', type: 'person' });
  await kg.addEntity({ id: 'france', name: 'France', type: 'place' });
  await kg.addEntity({ id: 'paris', name: 'Paris', type: 'place' });
  await kg.addEntity({ id: 'shakespeare', name: 'William Shakespeare', type: 'person' });
  await kg.addEntity({ id: 'romeo_juliet', name: 'Romeo and Juliet', type: 'thing' });

  // Add sample triples
  await kg.addTriple('india', 'capital_of', 'new_delhi');
  await kg.addTriple('france', 'capital_of', 'paris');
  await kg.addTriple('romeo_juliet', 'written_by', 'shakespeare');

  return kg;
}
