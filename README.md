# 🎯 KBC AI - Adaptive Quiz Platform

<div align="center">

![KBC AI Banner](https://img.shields.io/badge/KBC-AI%20Quiz%20Platform-gold?style=for-the-badge&logo=brain&logoColor=white)

[![Next.js](https://img.shields.io/badge/Next.js-15-black?style=flat-square&logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue?style=flat-square&logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-38B2AC?style=flat-square&logo=tailwind-css)](https://tailwindcss.com/)
[![Python](https://img.shields.io/badge/Python-3.11-3776AB?style=flat-square&logo=python)](https://www.python.org/)
[![License](https://img.shields.io/badge/License-MIT-green?style=flat-square)](LICENSE)

**An intelligent quiz platform inspired by "Kaun Banega Crorepati" with ML-powered adaptive difficulty, ELO rating system, and real-time analytics.**

[Live Demo](#) · [Features](#-features) · [Tech Stack](#-tech-stack) · [Installation](#-installation) · [Author](#-author)

</div>

---

## 🌟 Features

### 🎮 **Game Features**
- 🎯 **400+ Quiz Questions** across multiple categories
- 💡 **3 Lifelines** - 50:50, Audience Poll, Ask Expert
- 🏆 **Prize Ladder** from ₹1,000 to ₹7 Crore
- ⏱️ **Timed Questions** with countdown timer
- 🎨 **Beautiful KBC-themed UI** with animations

### 🤖 **AI/ML Features**
- 📊 **ELO Rating System** - Dynamic player skill tracking (K-factor: 32)
- 🧠 **Adaptive Difficulty** - Questions selected based on player skill level
- 📈 **Performance Analytics** - Track accuracy by difficulty & category
- 🔮 **ML Training Data Export** - JSON/CSV export for model training
- 🕸️ **Knowledge Graph** - Entity relationships using TransE/ComplEx/RotatE
- 📝 **Question Generation** - T5/BART-based question generation
- 🔍 **Semantic Search** - Find similar questions using embeddings

### 📊 **Analytics Dashboard**
- Player performance trends
- Difficulty calibration analysis
- Category-wise accuracy breakdown
- Lifeline usage statistics
- Session activity metrics
- ML training data export

---

## 🛠️ Tech Stack

### **Frontend**
| Technology | Purpose |
|------------|---------|
| Next.js 15 | React Framework with App Router |
| TypeScript | Type-safe development |
| Tailwind CSS | Utility-first styling |
| GSAP | Smooth animations |
| Lucide React | Beautiful icons |
| Radix UI | Accessible components |

### **Backend & ML**
| Technology | Purpose |
|------------|---------|
| Python FastAPI | ML Backend Server |
| PyKEEN | Knowledge Graph Embeddings |
| Transformers.js | Browser-based ML inference |
| ONNX Runtime | Optimized model execution |

### **ML Models Used**
- **TransE** - Knowledge graph entity embeddings
- **ComplEx/RotatE** - Complex relational patterns
- **T5/BART** - Question generation
- **RoBERTa/DeBERTa** - Text embeddings & classification

---

## 📁 Project Structure

```
kbc/
├── app/                    # Next.js App Router
│   ├── page.tsx           # Main game page
│   └── analytics/         # Analytics dashboard
├── components/            # React components
│   ├── home-screen.tsx    # Home with player profile
│   ├── quiz-screen.tsx    # Quiz gameplay
│   ├── result-screen.tsx  # Game results
│   ├── lifelines.tsx      # Lifeline components
│   └── ui/               # Shadcn UI components
├── lib/                   # Core utilities
│   ├── player-rating.ts   # ELO rating system
│   ├── adaptive-difficulty.ts  # Adaptive question selection
│   ├── analytics.ts       # ML data collection
│   ├── game-context.tsx   # Game state management
│   └── ml/               # ML service modules
│       ├── index.ts       # Main ML service
│       ├── embeddings.ts  # Text embeddings
│       ├── knowledge-graph.ts  # KG operations
│       └── question-generator.ts  # Question gen
├── ml-backend/           # Python ML backend
│   ├── main.py           # FastAPI server
│   ├── kg_embeddings.py  # PyKEEN models
│   └── requirements.txt  # Python dependencies
├── public/
│   └── questions.json    # Question database
└── hooks/                # Custom React hooks
```

---

## 🚀 Installation

### Prerequisites
- Node.js 18+ 
- Python 3.11+ (for ML backend)
- pnpm (recommended) or npm

### Quick Start

```bash
# Clone the repository
git clone https://github.com/oggigachad/KBC.git
cd KBC

# Install dependencies
pnpm install

# Start development server
pnpm dev
```

### ML Backend (Optional)

```bash
# Navigate to ML backend
cd ml-backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Start FastAPI server
uvicorn main:app --reload --port 8000
```

---

## 🎮 How to Play

1. **Enter your name** - Your progress and ELO rating will be saved
2. **Start the game** - Questions are adaptively selected based on your skill
3. **Answer questions** - You have limited time for each question
4. **Use lifelines wisely** - 50:50, Audience Poll, Ask Expert
5. **Track your progress** - View your stats and rating after each game
6. **Check analytics** - Visit `/analytics` for detailed performance insights

---

## 📊 ELO Rating System

| Skill Level | Rating Range | Question Distribution |
|-------------|--------------|----------------------|
| Beginner | 0 - 1000 | 70% Easy, 25% Medium, 5% Hard |
| Intermediate | 1001 - 1400 | 40% Easy, 45% Medium, 15% Hard |
| Advanced | 1401 - 1800 | 25% Easy, 45% Medium, 30% Hard |
| Expert | 1801 - 2200 | 15% Easy, 35% Medium, 50% Hard |
| Master | 2201+ | 10% Easy, 30% Medium, 60% Hard |

---

## 📈 ML Training Data Format

Export your gameplay data for ML model training:

```json
{
  "features": {
    "question_index": 5,
    "difficulty": 2,
    "category_encoded": 3,
    "player_rating": 1450,
    "player_skill_level": 3,
    "time_taken": 15,
    "used_lifeline": 0,
    "previous_correct": 4,
    "running_accuracy": 0.8
  },
  "target": {
    "correct": 1
  }
}
```

---

## 🖼️ Screenshots

<div align="center">

| Home Screen | Quiz Screen |
|:-----------:|:-----------:|
| ![Home](https://via.placeholder.com/400x300/1e3a8a/fbbf24?text=Home+Screen) | ![Quiz](https://via.placeholder.com/400x300/1e3a8a/fbbf24?text=Quiz+Screen) |

| Analytics Dashboard | Player Profile |
|:-------------------:|:--------------:|
| ![Analytics](https://via.placeholder.com/400x300/1e3a8a/fbbf24?text=Analytics) | ![Profile](https://via.placeholder.com/400x300/1e3a8a/fbbf24?text=Profile) |

</div>

---

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 👨‍💻 Author

<div align="center">

### **Aakash Sarang**

[![LinkedIn](https://img.shields.io/badge/LinkedIn-Aakash%20Sarang-0077B5?style=for-the-badge&logo=linkedin)](https://www.linkedin.com/in/aakash-sarang-38b681263/)
[![GitHub](https://img.shields.io/badge/GitHub-oggigachad-181717?style=for-the-badge&logo=github)](https://github.com/oggigachad)

*AI/Full-Stack Developer | Building intelligent applications*

</div>

---

## ⭐ Show Your Support

If you found this project helpful, please give it a ⭐ on GitHub!

---

<div align="center">

**Built with ❤️ by [Aakash Sarang](https://github.com/oggigachad)**

*🎯 KBC AI - Where Knowledge Meets Intelligence*

</div>
