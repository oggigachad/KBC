/**
 * ComplEx/RotatE-style Relation Modeling
 * For modeling complex relational patterns in quiz data
 * Best accuracy for symmetric, antisymmetric, and compositional relations
 */

import { generateEmbedding, cosineSimilarity } from './embeddings';

export interface ComplexEmbedding {
  real: number[];
  imaginary: number[];
}

export interface RelationPattern {
  type: 'symmetric' | 'antisymmetric' | 'inverse' | 'composition' | 'reflexive';
  confidence: number;
}

/**
 * ComplEx-style relation modeling
 * Uses complex-valued embeddings for better relation pattern modeling
 */
export class ComplExRelationModel {
  private entityEmbeddings: Map<string, ComplexEmbedding> = new Map();
  private relationEmbeddings: Map<string, ComplexEmbedding> = new Map();
  private embeddingDim: number = 192; // Half of 384 for real + imaginary

  /**
   * Convert real embedding to complex embedding
   */
  private toComplexEmbedding(realEmbedding: number[]): ComplexEmbedding {
    const half = Math.floor(realEmbedding.length / 2);
    return {
      real: realEmbedding.slice(0, half),
      imaginary: realEmbedding.slice(half),
    };
  }

  /**
   * Add entity with complex embedding
   */
  async addEntity(id: string, name: string): Promise<void> {
    const embedding = await generateEmbedding(name);
    this.entityEmbeddings.set(id, this.toComplexEmbedding(embedding));
  }

  /**
   * Add relation with complex embedding
   */
  async addRelation(id: string, name: string): Promise<void> {
    const embedding = await generateEmbedding(name);
    this.relationEmbeddings.set(id, this.toComplexEmbedding(embedding));
  }

  /**
   * ComplEx scoring function: Re(<h, r, conj(t)>)
   * where <> is the three-way dot product
   */
  score(headId: string, relationId: string, tailId: string): number {
    const h = this.entityEmbeddings.get(headId);
    const r = this.relationEmbeddings.get(relationId);
    const t = this.entityEmbeddings.get(tailId);

    if (!h || !r || !t) return 0;

    let score = 0;
    for (let i = 0; i < this.embeddingDim; i++) {
      // ComplEx: Re(h_r * r_r * t_r + h_r * r_i * t_i + h_i * r_r * t_i - h_i * r_i * t_r)
      score += h.real[i] * r.real[i] * t.real[i];
      score += h.real[i] * r.imaginary[i] * t.imaginary[i];
      score += h.imaginary[i] * r.real[i] * t.imaginary[i];
      score -= h.imaginary[i] * r.imaginary[i] * t.real[i];
    }

    return score;
  }

  /**
   * Detect relation pattern types
   */
  async detectRelationPattern(
    relationId: string,
    sampleTriples: { head: string; tail: string }[]
  ): Promise<RelationPattern[]> {
    const patterns: RelationPattern[] = [];

    // Check for symmetric pattern: r(a,b) implies r(b,a)
    let symmetricCount = 0;
    let totalPairs = 0;
    for (const triple of sampleTriples) {
      const forwardScore = this.score(triple.head, relationId, triple.tail);
      const reverseScore = this.score(triple.tail, relationId, triple.head);
      if (Math.abs(forwardScore - reverseScore) < 0.1) {
        symmetricCount++;
      }
      totalPairs++;
    }
    if (symmetricCount / totalPairs > 0.8) {
      patterns.push({ type: 'symmetric', confidence: symmetricCount / totalPairs });
    }

    // Check for antisymmetric pattern
    let antisymmetricCount = 0;
    for (const triple of sampleTriples) {
      const forwardScore = this.score(triple.head, relationId, triple.tail);
      const reverseScore = this.score(triple.tail, relationId, triple.head);
      if (forwardScore > 0.5 && reverseScore < -0.5) {
        antisymmetricCount++;
      }
    }
    if (antisymmetricCount / totalPairs > 0.8) {
      patterns.push({ type: 'antisymmetric', confidence: antisymmetricCount / totalPairs });
    }

    return patterns;
  }

  /**
   * Predict tail entity given head and relation
   */
  predictTail(
    headId: string,
    relationId: string,
    candidateIds: string[],
    topK: number = 5
  ): { entityId: string; score: number }[] {
    const scores = candidateIds.map((tailId) => ({
      entityId: tailId,
      score: this.score(headId, relationId, tailId),
    }));

    return scores.sort((a, b) => b.score - a.score).slice(0, topK);
  }

  /**
   * Predict head entity given relation and tail
   */
  predictHead(
    relationId: string,
    tailId: string,
    candidateIds: string[],
    topK: number = 5
  ): { entityId: string; score: number }[] {
    const scores = candidateIds.map((headId) => ({
      entityId: headId,
      score: this.score(headId, relationId, tailId),
    }));

    return scores.sort((a, b) => b.score - a.score).slice(0, topK);
  }
}

/**
 * RotatE-style relation modeling
 * Models relations as rotations in complex space
 * Good for modeling hierarchical and compositional relations
 */
export class RotatERelationModel {
  private entityEmbeddings: Map<string, ComplexEmbedding> = new Map();
  private relationPhases: Map<string, number[]> = new Map();
  private embeddingDim: number = 192;

  /**
   * Convert embedding to unit complex numbers
   */
  private toUnitComplexEmbedding(embedding: number[]): ComplexEmbedding {
    const half = Math.floor(embedding.length / 2);
    const real: number[] = [];
    const imaginary: number[] = [];

    for (let i = 0; i < half; i++) {
      // Normalize to unit circle
      const mag = Math.sqrt(embedding[i] ** 2 + embedding[i + half] ** 2);
      real.push(embedding[i] / (mag || 1));
      imaginary.push(embedding[i + half] / (mag || 1));
    }

    return { real, imaginary };
  }

  /**
   * Add entity with unit complex embedding
   */
  async addEntity(id: string, name: string): Promise<void> {
    const embedding = await generateEmbedding(name);
    this.entityEmbeddings.set(id, this.toUnitComplexEmbedding(embedding));
  }

  /**
   * Add relation as rotation phases
   */
  async addRelation(id: string, name: string): Promise<void> {
    const embedding = await generateEmbedding(name);
    // Convert to phase angles
    const phases = embedding.slice(0, this.embeddingDim).map((v) => Math.atan2(v, 1));
    this.relationPhases.set(id, phases);
  }

  /**
   * RotatE scoring: ||h ◦ r - t|| where ◦ is element-wise rotation
   */
  score(headId: string, relationId: string, tailId: string): number {
    const h = this.entityEmbeddings.get(headId);
    const r = this.relationPhases.get(relationId);
    const t = this.entityEmbeddings.get(tailId);

    if (!h || !r || !t) return 0;

    let distance = 0;
    for (let i = 0; i < this.embeddingDim; i++) {
      // Rotate h by r
      const cosR = Math.cos(r[i]);
      const sinR = Math.sin(r[i]);
      const rotatedReal = h.real[i] * cosR - h.imaginary[i] * sinR;
      const rotatedImag = h.real[i] * sinR + h.imaginary[i] * cosR;

      // Distance to t
      const diffReal = rotatedReal - t.real[i];
      const diffImag = rotatedImag - t.imaginary[i];
      distance += diffReal * diffReal + diffImag * diffImag;
    }

    // Convert distance to score (higher is better)
    return Math.exp(-Math.sqrt(distance));
  }

  /**
   * Check if relation is compositional: r1 ◦ r2 = r3
   */
  checkComposition(
    relation1Id: string,
    relation2Id: string,
    relation3Id: string
  ): number {
    const r1 = this.relationPhases.get(relation1Id);
    const r2 = this.relationPhases.get(relation2Id);
    const r3 = this.relationPhases.get(relation3Id);

    if (!r1 || !r2 || !r3) return 0;

    let similarity = 0;
    for (let i = 0; i < this.embeddingDim; i++) {
      // r1 + r2 should equal r3 for composition
      const composed = r1[i] + r2[i];
      const diff = Math.abs(composed - r3[i]);
      similarity += 1 - Math.min(diff / Math.PI, 1);
    }

    return similarity / this.embeddingDim;
  }
}

/**
 * Create a relation model for quiz question understanding
 */
export async function createQuizRelationModel(): Promise<ComplExRelationModel> {
  const model = new ComplExRelationModel();

  // Add common quiz entities
  const entities = [
    'India', 'France', 'Japan', 'USA', 'China',
    'Mahatma Gandhi', 'Einstein', 'Shakespeare', 'Newton',
    'Paris', 'Tokyo', 'New Delhi', 'Washington DC',
    'Mona Lisa', 'Romeo and Juliet', 'Theory of Relativity',
  ];

  for (const entity of entities) {
    await model.addEntity(entity.toLowerCase().replace(/\s+/g, '_'), entity);
  }

  // Add common relations
  const relations = [
    'capital_of', 'born_in', 'created_by', 'discovered_by',
    'located_in', 'part_of', 'leader_of', 'authored_by',
  ];

  for (const relation of relations) {
    await model.addRelation(relation, relation.replace(/_/g, ' '));
  }

  return model;
}
