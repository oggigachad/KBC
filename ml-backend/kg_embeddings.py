"""
Knowledge Graph Embeddings using PyKEEN
TransE, ComplEx, and RotatE implementations

This module provides production-ready KG embeddings for:
- Entity relationship modeling
- Link prediction
- Question generation from knowledge graphs
"""

import torch
from pykeen.pipeline import pipeline
from pykeen.models import TransE, ComplEx, RotatE
from pykeen.triples import TriplesFactory
from pykeen.predict import predict_target
import numpy as np
from typing import List, Tuple, Dict, Optional
import json


class QuizKnowledgeGraph:
    """
    Knowledge Graph for quiz question understanding and generation
    Uses TransE, ComplEx, or RotatE based on use case
    """
    
    def __init__(self, model_type: str = "transe"):
        """
        Initialize with specified model type
        
        Args:
            model_type: One of 'transe', 'complex', or 'rotate'
        """
        self.model_type = model_type.lower()
        self.model = None
        self.triples_factory = None
        self.entity_to_id = {}
        self.relation_to_id = {}
        self.id_to_entity = {}
        self.id_to_relation = {}
        
    def create_triples_factory(self, triples: List[Tuple[str, str, str]]) -> TriplesFactory:
        """
        Create a TriplesFactory from raw triples
        
        Args:
            triples: List of (head, relation, tail) tuples
        """
        # Convert to numpy array format
        triples_array = np.array(triples, dtype=str)
        
        self.triples_factory = TriplesFactory.from_labeled_triples(triples_array)
        
        # Store mappings
        self.entity_to_id = self.triples_factory.entity_to_id
        self.relation_to_id = self.triples_factory.relation_to_id
        self.id_to_entity = {v: k for k, v in self.entity_to_id.items()}
        self.id_to_relation = {v: k for k, v in self.relation_to_id.items()}
        
        return self.triples_factory
    
    def train(
        self,
        triples: List[Tuple[str, str, str]],
        epochs: int = 100,
        embedding_dim: int = 100,
        learning_rate: float = 0.01
    ) -> Dict:
        """
        Train the knowledge graph embedding model
        
        Args:
            triples: Training triples
            epochs: Number of training epochs
            embedding_dim: Dimension of embeddings
            learning_rate: Learning rate
        """
        self.create_triples_factory(triples)
        
        # Select model class
        model_cls = {
            "transe": TransE,
            "complex": ComplEx,
            "rotate": RotatE
        }.get(self.model_type, TransE)
        
        # Run training pipeline
        result = pipeline(
            training=self.triples_factory,
            model=model_cls,
            model_kwargs={"embedding_dim": embedding_dim},
            optimizer_kwargs={"lr": learning_rate},
            training_kwargs={"num_epochs": epochs},
            random_seed=42,
        )
        
        self.model = result.model
        
        return {
            "model": self.model_type,
            "epochs": epochs,
            "embedding_dim": embedding_dim,
            "num_entities": len(self.entity_to_id),
            "num_relations": len(self.relation_to_id),
            "num_triples": len(triples)
        }
    
    def get_entity_embedding(self, entity: str) -> Optional[np.ndarray]:
        """Get embedding for an entity"""
        if entity not in self.entity_to_id or self.model is None:
            return None
        
        entity_id = self.entity_to_id[entity]
        embedding = self.model.entity_representations[0](
            torch.tensor([entity_id])
        ).detach().numpy()[0]
        
        return embedding
    
    def get_relation_embedding(self, relation: str) -> Optional[np.ndarray]:
        """Get embedding for a relation"""
        if relation not in self.relation_to_id or self.model is None:
            return None
        
        relation_id = self.relation_to_id[relation]
        embedding = self.model.relation_representations[0](
            torch.tensor([relation_id])
        ).detach().numpy()[0]
        
        return embedding
    
    def predict_tail(
        self,
        head: str,
        relation: str,
        top_k: int = 5
    ) -> List[Tuple[str, float]]:
        """
        Predict tail entities given head and relation
        
        Args:
            head: Head entity
            relation: Relation
            top_k: Number of predictions to return
        """
        if self.model is None or self.triples_factory is None:
            return []
        
        if head not in self.entity_to_id or relation not in self.relation_to_id:
            return []
        
        predictions = predict_target(
            model=self.model,
            head=head,
            relation=relation,
            triples_factory=self.triples_factory,
        ).df
        
        results = []
        for _, row in predictions.head(top_k).iterrows():
            results.append((row["tail_label"], float(row["score"])))
        
        return results
    
    def predict_head(
        self,
        relation: str,
        tail: str,
        top_k: int = 5
    ) -> List[Tuple[str, float]]:
        """
        Predict head entities given relation and tail
        """
        if self.model is None or self.triples_factory is None:
            return []
        
        if tail not in self.entity_to_id or relation not in self.relation_to_id:
            return []
        
        predictions = predict_target(
            model=self.model,
            relation=relation,
            tail=tail,
            triples_factory=self.triples_factory,
        ).df
        
        results = []
        for _, row in predictions.head(top_k).iterrows():
            results.append((row["head_label"], float(row["score"])))
        
        return results
    
    def find_similar_entities(
        self,
        entity: str,
        top_k: int = 5
    ) -> List[Tuple[str, float]]:
        """Find similar entities based on embedding similarity"""
        target_embedding = self.get_entity_embedding(entity)
        if target_embedding is None:
            return []
        
        similarities = []
        for ent in self.entity_to_id.keys():
            if ent == entity:
                continue
            
            ent_embedding = self.get_entity_embedding(ent)
            if ent_embedding is not None:
                # Cosine similarity
                sim = np.dot(target_embedding, ent_embedding) / (
                    np.linalg.norm(target_embedding) * np.linalg.norm(ent_embedding)
                )
                similarities.append((ent, float(sim)))
        
        similarities.sort(key=lambda x: x[1], reverse=True)
        return similarities[:top_k]
    
    def generate_question_from_triple(
        self,
        head: str,
        relation: str,
        tail: str
    ) -> Dict:
        """Generate a quiz question from a knowledge triple"""
        templates = {
            "capital_of": f"What is the capital of {head}?",
            "born_in": f"Where was {head} born?",
            "created_by": f"Who created {head}?",
            "written_by": f"Who wrote {head}?",
            "discovered_by": f"Who discovered {head}?",
            "located_in": f"Where is {head} located?",
            "leader_of": f"Who is/was the leader of {head}?",
            "founded_in": f"When was {head} founded?",
        }
        
        question = templates.get(
            relation,
            f"What is the {relation.replace('_', ' ')} of {head}?"
        )
        
        # Generate distractors from similar entities
        similar = self.find_similar_entities(tail, top_k=4)
        distractors = [s[0] for s in similar if s[0] != tail][:3]
        
        options = [tail] + distractors
        np.random.shuffle(options)
        
        return {
            "question": question,
            "options": list(options),
            "answer": tail,
            "source_triple": (head, relation, tail)
        }
    
    def save_model(self, path: str):
        """Save model to disk"""
        if self.model is not None:
            torch.save({
                "model_state": self.model.state_dict(),
                "entity_to_id": self.entity_to_id,
                "relation_to_id": self.relation_to_id,
                "model_type": self.model_type
            }, path)
    
    def load_model(self, path: str):
        """Load model from disk"""
        checkpoint = torch.load(path)
        self.entity_to_id = checkpoint["entity_to_id"]
        self.relation_to_id = checkpoint["relation_to_id"]
        self.id_to_entity = {v: k for k, v in self.entity_to_id.items()}
        self.id_to_relation = {v: k for k, v in self.relation_to_id.items()}
        self.model_type = checkpoint["model_type"]
        # Model needs to be reconstructed - this is a simplified version


# Sample quiz knowledge base
QUIZ_TRIPLES = [
    # Countries and capitals
    ("India", "capital_of", "New Delhi"),
    ("France", "capital_of", "Paris"),
    ("Japan", "capital_of", "Tokyo"),
    ("USA", "capital_of", "Washington DC"),
    ("UK", "capital_of", "London"),
    ("Germany", "capital_of", "Berlin"),
    ("China", "capital_of", "Beijing"),
    ("Australia", "capital_of", "Canberra"),
    
    # Famous people and birthplaces
    ("Mahatma Gandhi", "born_in", "Porbandar"),
    ("Albert Einstein", "born_in", "Ulm"),
    ("William Shakespeare", "born_in", "Stratford-upon-Avon"),
    ("Leonardo da Vinci", "born_in", "Vinci"),
    
    # Works and creators
    ("Mona Lisa", "created_by", "Leonardo da Vinci"),
    ("Romeo and Juliet", "written_by", "William Shakespeare"),
    ("Theory of Relativity", "created_by", "Albert Einstein"),
    ("Hamlet", "written_by", "William Shakespeare"),
    
    # Scientific discoveries
    ("Penicillin", "discovered_by", "Alexander Fleming"),
    ("Gravity", "discovered_by", "Isaac Newton"),
    ("Radium", "discovered_by", "Marie Curie"),
    
    # Landmarks and locations
    ("Eiffel Tower", "located_in", "Paris"),
    ("Taj Mahal", "located_in", "Agra"),
    ("Great Wall", "located_in", "China"),
    ("Colosseum", "located_in", "Rome"),
]


def create_quiz_kg(model_type: str = "transe") -> QuizKnowledgeGraph:
    """Create and train a quiz knowledge graph"""
    kg = QuizKnowledgeGraph(model_type)
    kg.train(QUIZ_TRIPLES, epochs=50, embedding_dim=50)
    return kg


if __name__ == "__main__":
    # Demo
    print("Creating Quiz Knowledge Graph with TransE...")
    kg = create_quiz_kg("transe")
    
    print("\nPredicting capital of India:")
    predictions = kg.predict_tail("India", "capital_of")
    for entity, score in predictions:
        print(f"  {entity}: {score:.4f}")
    
    print("\nFinding similar entities to 'France':")
    similar = kg.find_similar_entities("France")
    for entity, score in similar:
        print(f"  {entity}: {score:.4f}")
    
    print("\nGenerating question from triple:")
    question = kg.generate_question_from_triple("France", "capital_of", "Paris")
    print(f"  Question: {question['question']}")
    print(f"  Options: {question['options']}")
    print(f"  Answer: {question['answer']}")
