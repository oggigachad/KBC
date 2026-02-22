// Prize ladder for KBC game
export const PRIZE_LADDER = [
    { level: 1, amount: '₹1,000', value: 1000 },
    { level: 2, amount: '₹2,000', value: 2000 },
    { level: 3, amount: '₹3,000', value: 3000 },
    { level: 4, amount: '₹5,000', value: 5000 },
    { level: 5, amount: '₹10,000', value: 10000 },
    { level: 6, amount: '₹20,000', value: 20000 },
    { level: 7, amount: '₹40,000', value: 40000 },
    { level: 8, amount: '₹80,000', value: 80000 },
    { level: 9, amount: '₹1,60,000', value: 160000 },
    { level: 10, amount: '₹3,20,000', value: 320000 },
    { level: 11, amount: '₹6,40,000', value: 640000 },
    { level: 12, amount: '₹12,50,000', value: 1250000 },
    { level: 13, amount: '₹25,00,000', value: 2500000 },
    { level: 14, amount: '₹50,00,000', value: 5000000 },
    { level: 15, amount: '₹7,00,00,000', value: 70000000 }
];

// Game settings
export const GAME_CONFIG = {
    TOTAL_QUESTIONS: 15,
    TIME_PER_QUESTION: 60, // seconds
    LIFELINES: {
        FIFTY_FIFTY: 'fiftyFifty',
        AUDIENCE_POLL: 'audiencePoll',
        PHONE_A_FRIEND: 'phoneAFriend'
    }
};

// Difficulty levels for question selection
export const DIFFICULTY_LEVELS = {
    EASY: { min: 1, max: 5, questionPool: 50 }, // Questions 1-5: Pick from first 50 questions
    MEDIUM: { min: 6, max: 10, questionPool: 50 }, // Questions 6-10: Pick from next 50 questions  
    HARD: { min: 11, max: 13, questionPool: 50 }, // Questions 11-13: Pick from next 50 questions
    EXPERT: { min: 14, max: 15, questionPool: 50 } // Questions 14-15: Pick from last 50 questions
};