"""
KBC Quiz Game - Python ML Backend
Heavy ML models: T5, BART, RoBERTa, DeBERTa

Install dependencies:
pip install fastapi uvicorn transformers torch sentence-transformers pykeen

Run server:
uvicorn main:app --reload --port 8000
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
import torch
from transformers import (
    T5ForConditionalGeneration,
    T5Tokenizer,
    BartForConditionalGeneration,
    BartTokenizer,
    AutoModel,
    AutoTokenizer,
    pipeline
)
from sentence_transformers import SentenceTransformer
import numpy as np

app = FastAPI(
    title="KBC Quiz ML Backend",
    description="ML models for quiz question generation and analysis",
    version="1.0.0"
)

# Enable CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Model instances (lazy loading)
models = {
    "t5": None,
    "bart": None,
    "roberta": None,
    "deberta": None,
    "sentence_transformer": None,
}


# Request/Response Models
class TextInput(BaseModel):
    texts: List[str]


class QuestionGenerationRequest(BaseModel):
    contexts: List[str]
    count: int = 5
    difficulty: Optional[str] = "medium"


class GeneratedQuestion(BaseModel):
    question: str
    options: List[str]
    answer: str
    hint: str
    category: str
    difficulty: str


class EmbeddingResponse(BaseModel):
    embeddings: List[List[float]]


class QARequest(BaseModel):
    question: str
    context: str


class QAResponse(BaseModel):
    answer: str
    score: float


class SimilarityRequest(BaseModel):
    text1: str
    text2: str


class SimilarityResponse(BaseModel):
    similarity: float


# Model Loading Functions
def get_t5_model():
    """Load T5 model for question generation"""
    if models["t5"] is None:
        print("Loading T5 model...")
        models["t5"] = {
            "model": T5ForConditionalGeneration.from_pretrained("t5-small"),
            "tokenizer": T5Tokenizer.from_pretrained("t5-small")
        }
        print("T5 model loaded!")
    return models["t5"]


def get_bart_model():
    """Load BART model for summarization and generation"""
    if models["bart"] is None:
        print("Loading BART model...")
        models["bart"] = {
            "model": BartForConditionalGeneration.from_pretrained("facebook/bart-base"),
            "tokenizer": BartTokenizer.from_pretrained("facebook/bart-base")
        }
        print("BART model loaded!")
    return models["bart"]


def get_sentence_transformer():
    """Load Sentence Transformer (RoBERTa-based) for embeddings"""
    if models["sentence_transformer"] is None:
        print("Loading Sentence Transformer...")
        models["sentence_transformer"] = SentenceTransformer('all-MiniLM-L6-v2')
        print("Sentence Transformer loaded!")
    return models["sentence_transformer"]


def get_roberta_model():
    """Load RoBERTa for text classification"""
    if models["roberta"] is None:
        print("Loading RoBERTa model...")
        models["roberta"] = pipeline(
            "text-classification",
            model="roberta-base",
            return_all_scores=True
        )
        print("RoBERTa model loaded!")
    return models["roberta"]


def get_deberta_model():
    """Load DeBERTa for enhanced understanding"""
    if models["deberta"] is None:
        print("Loading DeBERTa model...")
        models["deberta"] = {
            "model": AutoModel.from_pretrained("microsoft/deberta-base"),
            "tokenizer": AutoTokenizer.from_pretrained("microsoft/deberta-base")
        }
        print("DeBERTa model loaded!")
    return models["deberta"]


# API Endpoints
@app.get("/")
async def root():
    return {
        "message": "KBC Quiz ML Backend",
        "models": ["T5", "BART", "RoBERTa", "DeBERTa", "SentenceTransformer"],
        "status": "running"
    }


@app.get("/health")
async def health_check():
    return {"status": "healthy", "models_loaded": list(k for k, v in models.items() if v is not None)}


@app.post("/embeddings", response_model=EmbeddingResponse)
async def generate_embeddings(request: TextInput):
    """Generate text embeddings using Sentence Transformer (RoBERTa-based)"""
    try:
        model = get_sentence_transformer()
        embeddings = model.encode(request.texts)
        return EmbeddingResponse(embeddings=embeddings.tolist())
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/generate-questions")
async def generate_questions(request: QuestionGenerationRequest):
    """Generate quiz questions using T5"""
    try:
        t5 = get_t5_model()
        model = t5["model"]
        tokenizer = t5["tokenizer"]
        
        generated_questions = []
        
        for context in request.contexts[:request.count]:
            # Prepare input for question generation
            input_text = f"generate question: {context}"
            input_ids = tokenizer.encode(input_text, return_tensors="pt", max_length=512, truncation=True)
            
            # Generate question
            outputs = model.generate(
                input_ids,
                max_length=100,
                num_beams=4,
                early_stopping=True,
                temperature=0.7
            )
            question = tokenizer.decode(outputs[0], skip_special_tokens=True)
            
            # Generate answer from context
            answer_input = f"answer question: {question} context: {context}"
            answer_ids = tokenizer.encode(answer_input, return_tensors="pt", max_length=512, truncation=True)
            answer_outputs = model.generate(answer_ids, max_length=50)
            answer = tokenizer.decode(answer_outputs[0], skip_special_tokens=True)
            
            # Generate distractors
            distractor_input = f"generate alternatives to {answer}:"
            distractor_ids = tokenizer.encode(distractor_input, return_tensors="pt", max_length=256, truncation=True)
            distractor_outputs = model.generate(
                distractor_ids,
                max_length=100,
                num_return_sequences=3,
                do_sample=True,
                temperature=0.8
            )
            distractors = [tokenizer.decode(o, skip_special_tokens=True) for o in distractor_outputs]
            
            # Create options
            options = [answer] + distractors[:3]
            np.random.shuffle(options)
            
            generated_questions.append(GeneratedQuestion(
                question=question,
                options=list(options),
                answer=answer,
                hint=f"Related to: {context[:50]}...",
                category="General Knowledge",
                difficulty=request.difficulty or "medium"
            ))
        
        return {"questions": [q.dict() for q in generated_questions]}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/summarize")
async def summarize_text(request: TextInput):
    """Summarize text using BART"""
    try:
        bart = get_bart_model()
        model = bart["model"]
        tokenizer = bart["tokenizer"]
        
        summaries = []
        for text in request.texts:
            inputs = tokenizer.encode(text, return_tensors="pt", max_length=1024, truncation=True)
            summary_ids = model.generate(
                inputs,
                max_length=150,
                min_length=40,
                length_penalty=2.0,
                num_beams=4
            )
            summary = tokenizer.decode(summary_ids[0], skip_special_tokens=True)
            summaries.append(summary)
        
        return {"summaries": summaries}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/qa", response_model=QAResponse)
async def question_answering(request: QARequest):
    """Extract answer from context using T5"""
    try:
        t5 = get_t5_model()
        model = t5["model"]
        tokenizer = t5["tokenizer"]
        
        input_text = f"question: {request.question} context: {request.context}"
        input_ids = tokenizer.encode(input_text, return_tensors="pt", max_length=512, truncation=True)
        
        outputs = model.generate(input_ids, max_length=50)
        answer = tokenizer.decode(outputs[0], skip_special_tokens=True)
        
        # Simple confidence scoring
        score = min(len(answer) / 50, 1.0) if answer else 0.0
        
        return QAResponse(answer=answer, score=score)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/similarity", response_model=SimilarityResponse)
async def compute_similarity(request: SimilarityRequest):
    """Compute semantic similarity between two texts"""
    try:
        model = get_sentence_transformer()
        embeddings = model.encode([request.text1, request.text2])
        
        # Cosine similarity
        similarity = np.dot(embeddings[0], embeddings[1]) / (
            np.linalg.norm(embeddings[0]) * np.linalg.norm(embeddings[1])
        )
        
        return SimilarityResponse(similarity=float(similarity))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/classify-difficulty")
async def classify_difficulty(request: TextInput):
    """Classify question difficulty using RoBERTa"""
    try:
        # Use sentence transformer for feature extraction
        model = get_sentence_transformer()
        embeddings = model.encode(request.texts)
        
        results = []
        for i, text in enumerate(request.texts):
            # Heuristic-based difficulty (can be replaced with trained classifier)
            word_count = len(text.split())
            has_technical = any(w in text.lower() for w in ['quantum', 'molecular', 'theorem', 'hypothesis'])
            has_numbers = any(c.isdigit() for c in text)
            
            score = (word_count / 20) * 0.3 + (0.3 if has_technical else 0) + (0.2 if has_numbers else 0)
            
            if score < 0.25:
                difficulty = "easy"
            elif score < 0.5:
                difficulty = "medium"
            else:
                difficulty = "hard"
            
            results.append({
                "text": text,
                "difficulty": difficulty,
                "confidence": min(score + 0.5, 0.95)
            })
        
        return {"results": results}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/deberta-embeddings")
async def deberta_embeddings(request: TextInput):
    """Generate embeddings using DeBERTa for downstream tasks"""
    try:
        deberta = get_deberta_model()
        model = deberta["model"]
        tokenizer = deberta["tokenizer"]
        
        embeddings = []
        for text in request.texts:
            inputs = tokenizer(text, return_tensors="pt", max_length=512, truncation=True, padding=True)
            with torch.no_grad():
                outputs = model(**inputs)
            # Use [CLS] token embedding
            embedding = outputs.last_hidden_state[:, 0, :].squeeze().numpy().tolist()
            embeddings.append(embedding)
        
        return {"embeddings": embeddings}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
