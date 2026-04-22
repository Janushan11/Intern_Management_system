const DEFAULT_MODEL = process.env.GEMINI_MODEL || 'gemini-1.5-flash';

const ROLE_TOPIC_POOL = {
    cyber: [
        'Network Security',
        'Authentication',
        'Encryption',
        'Incident Response',
        'Threat Modeling',
        'Vulnerability Management',
        'Access Control',
        'Secure Coding',
        'SIEM Monitoring',
        'Phishing Defense',
        'Zero Trust',
        'Endpoint Security',
    ],
    software: [
        'API Design',
        'System Design',
        'Testing',
        'Refactoring',
        'Data Structures',
        'Concurrency',
        'DevOps',
        'Microservices',
        'Caching',
        'Code Review',
        'Error Handling',
        'Performance',
    ],
    ai: [
        'Feature Engineering',
        'Model Evaluation',
        'Overfitting',
        'Class Imbalance',
        'MLOps',
        'Data Drift',
        'Explainability',
        'Prompt Engineering',
        'Data Preparation',
        'Hyperparameter Tuning',
        'Neural Networks',
        'Ethics in AI',
    ],
    web: [
        'HTML Semantics',
        'CSS Layout',
        'React Hooks',
        'State Management',
        'API Integration',
        'Web Security',
        'Performance Optimization',
        'Accessibility',
        'Routing',
        'Authentication',
        'Caching',
        'SSR Fundamentals',
    ],
    data: [
        'SQL',
        'Data Cleaning',
        'Visualization',
        'Statistics',
        'A/B Testing',
        'Data Modeling',
        'ETL Pipelines',
        'Feature Selection',
        'Dashboards',
        'Data Governance',
        'Aggregation',
        'Quality Checks',
    ],
};

const ROLE_LABELS = {
    cyber: 'Cyber Security Analyst',
    software: 'Backend Developer',
    ai: 'AI/ML Engineer',
    web: 'Frontend Developer',
    data: 'Data Analyst',
};

const shuffleArray = (items) => {
    const copy = [...items];
    for (let i = copy.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
};

const cleanQuestion = (question, fallbackRole, fallbackDifficulty, index) => {
    const role = String(question?.role || fallbackRole || '').trim();
    const difficulty = String(question?.difficulty || fallbackDifficulty || 'medium').trim();
    const text = String(question?.question || '').trim();
    const rawOptions = Array.isArray(question?.options) ? question.options : [];
    const options = rawOptions
        .map((option) => String(option || '').trim())
        .filter(Boolean)
        .slice(0, 4);

    const correctIndex = Number(question?.correctIndex);
    const tags = Array.isArray(question?.tags)
        ? question.tags.map((tag) => String(tag || '').trim()).filter(Boolean).slice(0, 3)
        : [];

    if (!text || options.length < 2 || !Number.isInteger(correctIndex) || correctIndex < 0 || correctIndex >= options.length) {
        return null;
    }

    return {
        id: `${role || fallbackRole}-ai-${Date.now()}-${index}`,
        role: role || fallbackRole,
        difficulty,
        type: String(question?.type || 'mcq').trim() || 'mcq',
        question: text,
        options,
        correctIndex,
        tags,
    };
};

const parseAiResponse = (text) => {
    if (!text) {
        return null;
    }

    try {
        return JSON.parse(text);
    } catch {
        const match = String(text).match(/\[[\s\S]*\]/);
        if (!match) {
            return null;
        }

        try {
            return JSON.parse(match[0]);
        } catch {
            return null;
        }
    }
};

const buildFallbackQuestions = ({ role, difficulty, count }) => {
    const topics = ROLE_TOPIC_POOL[role] || [];
    const selectedTopics = shuffleArray(topics).slice(0, Math.max(count, 10));

    return selectedTopics.map((topic, index) => {
        const correctOption = `Best practice related to ${topic}`;
        const distractors = [
            `Ignore ${topic} in production systems`,
            `Use hardcoded credentials for ${topic}`,
            `Skip monitoring and testing for ${topic}`,
        ];
        const options = shuffleArray([correctOption, ...distractors]).slice(0, 4);
        const correctIndex = options.findIndex((option) => option === correctOption);

        return {
            id: `${role}-fallback-${Date.now()}-${index}`,
            role,
            difficulty,
            type: 'mcq',
            question: `For ${ROLE_LABELS[role] || role}, which option is the most reliable approach for ${topic}?`,
            options,
            correctIndex,
            tags: [topic],
        };
    }).slice(0, count);
};

const generateRoleQuiz = async ({ role, difficulty = 'easy', count = 10 }) => {
    const safeCount = Math.max(10, Math.min(Number(count) || 10, 15));
    const apiKey = String(process.env.GEMINI_API_KEY || '').trim();

    if (!apiKey) {
        return {
            source: 'fallback',
            questions: buildFallbackQuestions({ role, difficulty, count: safeCount }),
        };
    }

    const roleLabel = ROLE_LABELS[role] || role;
    const prompt = [
        `Generate ${safeCount} unique internship screening quiz questions for role: ${roleLabel}.`,
        `Difficulty level: ${difficulty}.`,
        'Return JSON ARRAY only. No markdown. No explanation.',
        'Each item must have exactly:',
        '{"role": string, "difficulty": string, "type": "mcq"|"scenario"|"true-false", "question": string, "options": string[4], "correctIndex": number, "tags": string[]}',
        'Constraints:',
        '- Questions must be practical and role-specific.',
        '- Avoid repeating similar wording.',
        '- Use clear and short options.',
        '- correctIndex must be between 0 and 3.',
    ].join('\n');

    const controller = new AbortController();
    const timerId = setTimeout(() => controller.abort(), 12000);

    try {
        const response = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/${DEFAULT_MODEL}:generateContent?key=${encodeURIComponent(apiKey)}`,
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                signal: controller.signal,
                body: JSON.stringify({
                    contents: [{ parts: [{ text: prompt }] }],
                    generationConfig: {
                        temperature: 0.7,
                        topP: 0.95,
                        maxOutputTokens: 3000,
                        responseMimeType: 'application/json',
                    },
                }),
            }
        );

        const payload = await response.json();
        const text = payload?.candidates?.[0]?.content?.parts?.[0]?.text || '';
        const parsed = parseAiResponse(text);

        if (!response.ok || !Array.isArray(parsed)) {
            return {
                source: 'fallback',
                questions: buildFallbackQuestions({ role, difficulty, count: safeCount }),
            };
        }

        const cleaned = parsed
            .map((item, index) => cleanQuestion(item, role, difficulty, index))
            .filter(Boolean)
            .slice(0, safeCount);

        if (cleaned.length < safeCount) {
            const fallback = buildFallbackQuestions({ role, difficulty, count: safeCount - cleaned.length });
            return {
                source: 'mixed',
                questions: [...cleaned, ...fallback],
            };
        }

        return {
            source: 'gemini',
            questions: cleaned,
        };
    } catch {
        return {
            source: 'fallback',
            questions: buildFallbackQuestions({ role, difficulty, count: safeCount }),
        };
    } finally {
        clearTimeout(timerId);
    }
};

module.exports = {
    generateRoleQuiz,
};
