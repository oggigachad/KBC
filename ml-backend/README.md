# KBC Quiz Game - ML Backend

This backend provides AI/ML capabilities for the KBC Quiz Game using state-of-the-art models.

## Models Used

| Use Case | Model | Description |
|----------|-------|-------------|
| **Fast Baseline** | TransE | Simple, fast, good start for knowledge graph embeddings |
| **Best Accuracy** | ComplEx / RotatE | Models complex relational patterns (symmetric, antisymmetric) |
| **Text + KBC** | T5 / BART | Leverages language context for question generation |
| **Scalable Embeddings** | RoBERTa / DeBERTa | Great text embeddings for downstream tasks |

## Quick Start

### Windows
```batch
cd ml-backend
setup.bat
```

### Linux/macOS
```bash
cd ml-backend
chmod +x setup.sh
./setup.sh
```

### Manual Setup
```bash
cd ml-backend
python -m venv venv

# Windows
venv\Scripts\activate

# Linux/macOS
source venv/bin/activate

pip install -r requirements.txt
python main.py
```

## API Endpoints

Once running, visit http://localhost:8000/docs for interactive API documentation.

### Core Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/embeddings` | POST | Generate text embeddings using Sentence Transformer |
| `/generate-questions` | POST | Generate quiz questions using T5 |
| `/qa` | POST | Question answering with context |
| `/similarity` | POST | Compute semantic similarity between texts |
| `/classify-difficulty` | POST | Classify question difficulty |
| `/summarize` | POST | Summarize text using BART |
| `/deberta-embeddings` | POST | Generate embeddings using DeBERTa |

### Example: Generate Questions

```bash
curl -X POST http://localhost:8000/generate-questions \
  -H "Content-Type: application/json" \
  -d '{
    "contexts": ["The Eiffel Tower is a wrought-iron lattice tower in Paris, France."],
    "count": 1,
    "difficulty": "medium"
  }'
```

### Example: Compute Similarity

```bash
curl -X POST http://localhost:8000/similarity \
  -H "Content-Type: application/json" \
  -d '{
    "text1": "What is the capital of France?",
    "text2": "Which city is the capital of France?"
  }'
```

## Knowledge Graph Features

The backend includes PyKEEN-based knowledge graph embeddings:

```python
from kg_embeddings import create_quiz_kg

# Create a knowledge graph with TransE
kg = create_quiz_kg("transe")

# Predict related entities
predictions = kg.predict_tail("India", "capital_of")

# Generate questions from triples
question = kg.generate_question_from_triple("France", "capital_of", "Paris")
```

## Frontend Integration

The Next.js frontend can use these models in two ways:

### 1. Client-side (Transformers.js)
Lightweight models run directly in the browser:
```typescript
import { useMLService } from '@/hooks/use-ml-service';

const { analyzeQuestion, findSimilarQuestions } = useMLService();
```

### 2. Server-side (Python Backend)
Heavier models run on the Python backend:
```typescript
const { generateQuestionsWithAI, getAdvancedEmbeddings } = useMLService({
  enablePythonBackend: true,
});
```

## Model Details

### TransE (Knowledge Graph)
- **Paper**: Translating Embeddings for Modeling Multi-relational Data
- **Use**: Entity relationship modeling, link prediction
- **Formula**: `h + r ≈ t` (head + relation ≈ tail)

### ComplEx
- **Paper**: Complex Embeddings for Simple Link Prediction
- **Use**: Symmetric and antisymmetric relations
- **Formula**: Uses complex-valued embeddings

### RotatE
- **Paper**: RotatE: Knowledge Graph Embedding by Relational Rotation
- **Use**: Compositional relations, hierarchies
- **Formula**: `t = h ◦ r` (rotation in complex space)

### T5 (Text-to-Text)
- **Model**: t5-small (60M parameters)
- **Use**: Question generation, answer extraction
- **Framework**: Hugging Face Transformers

### Sentence Transformers
- **Model**: all-MiniLM-L6-v2
- **Use**: Fast semantic similarity, embeddings
- **Dimensions**: 384

## Performance Tips

1. **GPU Acceleration**: Install `torch` with CUDA for faster inference
2. **Model Caching**: Models are loaded once and cached in memory
3. **Batch Processing**: Use batch endpoints for multiple items
4. **Quantization**: Transformers.js uses quantized models for browser

## License

MIT License - See main project LICENSE file.
