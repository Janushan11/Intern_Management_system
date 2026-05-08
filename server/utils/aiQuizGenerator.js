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

const ROLE_WORK_CONTEXT = {
    cyber: [
        'SOC triage and incident response workflow',
        'web application threat detection and mitigation',
        'identity and access hardening for internal systems',
    ],
    software: [
        'backend API implementation for production traffic',
        'distributed service reliability and scaling',
        'code review and test strategy for release safety',
    ],
    ai: [
        'model training and evaluation pipeline for real datasets',
        'monitoring model behavior after deployment',
        'feature engineering and data quality checks for ML tasks',
    ],
    web: [
        'frontend feature implementation with React and API integration',
        'performance and accessibility optimization for user-facing pages',
        'browser security and auth flow handling in SPAs',
    ],
    data: [
        'SQL analytics and dashboard KPI design for business reporting',
        'data quality validation in ETL pipelines',
        'statistical analysis and experiment interpretation',
    ],
};

const ROLE_PRACTICE_ACTIONS = {
    cyber: [
        'enforce MFA and conditional access policies',
        'deploy parameterized queries and strict input validation',
        'prioritize exposure assessment and immediate containment controls',
        'apply least privilege and audit dormant permissions',
        'triage alerts via SIEM correlation and response playbooks',
    ],
    software: [
        'profile bottlenecks before optimization changes',
        'write integration tests for critical business flows',
        'implement idempotent APIs and robust error handling',
        'use blue-green or rolling deployment with health checks',
        'add caching where read patterns and invalidation are clear',
    ],
    ai: [
        'measure F1 or PR-AUC for imbalanced classes',
        'monitor data drift and retraining triggers in production',
        'apply cross-validation and leakage prevention checks',
        'choose explainability methods like SHAP for critical predictions',
        'clean missing values with strategy aligned to data semantics',
    ],
    web: [
        'use HTTP-only secure cookies for auth tokens',
        'optimize rendering with memoization and code splitting',
        'apply semantic HTML and keyboard-accessible interactions',
        'implement guarded routes and predictable navigation state',
        'use lazy loading and image optimization for faster LCP',
    ],
    data: [
        'validate KPI definitions across data sources',
        'use window functions and joins for robust SQL analysis',
        'profile missing data before imputation decisions',
        'select statistical tests based on distribution assumptions',
        'build reproducible transformation steps for ETL consistency',
    ],
};

const GENERIC_ANTI_PATTERNS = [
    'skip validation and rely on manual checks only',
    'optimize prematurely without measuring baseline metrics',
    'hardcode sensitive values directly in source code',
    'ignore logs and alerts until a customer reports issues',
    'ship changes without tests for critical paths',
    'apply one approach blindly without checking context constraints',
    'disable security controls to simplify implementation',
];

const shuffleArray = (items) => {
    const copy = [...items];
    for (let i = copy.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
};

const normalizeQuestionText = (text) => String(text || '').trim().toLowerCase().replace(/\s+/g, ' ');

const randomPick = (items) => items[Math.floor(Math.random() * items.length)];

const randomSample = (items, count) => shuffleArray(items).slice(0, count);

const remapCorrectIndexWithShuffle = (options, correctIndex) => {
    const indexed = options.map((value, index) => ({ value, originalIndex: index }));
    const shuffled = shuffleArray(indexed);
    const newCorrectIndex = shuffled.findIndex((item) => item.originalIndex === correctIndex);
    return {
        options: shuffled.map((item) => item.value),
        correctIndex: newCorrectIndex,
    };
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

    const shuffled = remapCorrectIndexWithShuffle(options, correctIndex);

    return {
        id: `${role || fallbackRole}-ai-${Date.now()}-${index}`,
        role: role || fallbackRole,
        difficulty,
        type: String(question?.type || 'mcq').trim() || 'mcq',
        question: text,
        options: shuffled.options,
        correctIndex: shuffled.correctIndex,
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

const buildFallbackQuestions = ({ role, difficulty, count, avoidQuestions = [] }) => {
    const topics = ROLE_TOPIC_POOL[role] || [];
    const contexts = ROLE_WORK_CONTEXT[role] || ['real project delivery'];
    const goodActions = ROLE_PRACTICE_ACTIONS[role] || ['apply practical, testable engineering practices'];
    const avoidSet = new Set(
        avoidQuestions
            .map((question) => normalizeQuestionText(question))
            .filter(Boolean)
    );

    const templates = [
        ({ topic, context }) => `In a ${context}, what is the best first action to improve ${topic}?`,
        ({ topic, context }) => `You are reviewing a pull request in a ${context}. Which change best strengthens ${topic}?`,
        ({ topic, context }) => `During incident handling for ${context}, which decision most effectively addresses ${topic}?`,
        ({ topic, context }) => `For an intern task related to ${context}, which approach demonstrates strong ${topic} practice?`,
    ];

    const output = [];
    let attempts = 0;
    while (output.length < count && attempts < count * 10) {
        attempts += 1;
        const topic = randomPick(topics);
        const context = randomPick(contexts);
        const promptTemplate = randomPick(templates);
        const questionText = promptTemplate({ topic, context });
        const normalized = normalizeQuestionText(questionText);

        if (!topic || !normalized || avoidSet.has(normalized)) {
            continue;
        }

        avoidSet.add(normalized);
        const correctOption = randomPick(goodActions);
        const distractors = randomSample(
            GENERIC_ANTI_PATTERNS.filter((item) => item !== correctOption),
            3
        );

        const shuffled = remapCorrectIndexWithShuffle([correctOption, ...distractors], 0);
        output.push({
            id: `${role}-fallback-${Date.now()}-${output.length}`,
            role,
            difficulty,
            type: Math.random() > 0.5 ? 'scenario' : 'mcq',
            question: questionText,
            options: shuffled.options,
            correctIndex: shuffled.correctIndex,
            tags: [topic],
        });
    }

    return output.slice(0, count);
};

const dedupeQuestions = (questions, avoidQuestions = []) => {
    const seen = new Set(
        avoidQuestions.map((question) => normalizeQuestionText(question)).filter(Boolean)
    );

    const result = [];
    for (const question of questions) {
        const normalized = normalizeQuestionText(question?.question);
        if (!normalized || seen.has(normalized)) {
            continue;
        }
        seen.add(normalized);
        result.push(question);
    }
    return result;
};

const generateRoleQuiz = async ({ role, difficulty = 'easy', count = 10, seed = '', avoidQuestions = [] }) => {
    const safeCount = Math.max(10, Math.min(Number(count) || 10, 15));
    const apiKey = String(process.env.GEMINI_API_KEY || '').trim();
    const safeSeed = String(seed || `${Date.now()}-${Math.random()}`).slice(0, 80);
    const sanitizedAvoidQuestions = Array.isArray(avoidQuestions)
        ? avoidQuestions.map((question) => String(question || '').trim()).filter(Boolean).slice(0, 12)
        : [];

    if (!apiKey) {
        return {
            source: 'fallback',
            questions: buildFallbackQuestions({ role, difficulty, count: safeCount, avoidQuestions: sanitizedAvoidQuestions }),
        };
    }

    const roleLabel = ROLE_LABELS[role] || role;
    const roleContexts = ROLE_WORK_CONTEXT[role] || [];
    const avoidBlock = sanitizedAvoidQuestions.length
        ? `Avoid repeating these question stems:\n- ${sanitizedAvoidQuestions.join('\n- ')}`
        : 'No previous question restrictions.';

    const prompt = [
        `Generate ${safeCount} unique internship screening quiz questions for role: ${roleLabel}.`,
        `Difficulty level: ${difficulty}.`,
        `Nonce: ${safeSeed}`,
        `Context focus: ${roleContexts.join(' | ') || roleLabel}`,
        'Return JSON ARRAY only. No markdown. No explanation.',
        'Each item must have exactly:',
        '{"role": string, "difficulty": string, "type": "mcq"|"scenario"|"true-false", "question": string, "options": string[4], "correctIndex": number, "tags": string[]}',
        'Constraints:',
        '- Questions must be practical and role-specific to real tasks.',
        '- Mix styles: scenario, debugging, architecture, and troubleshooting.',
        '- Use concrete tools/workflow terms used in this role.',
        '- Avoid repeating similar wording.',
        '- Options must be plausible and not obviously fake.',
        '- correctIndex must be between 0 and 3.',
        avoidBlock,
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
                questions: buildFallbackQuestions({ role, difficulty, count: safeCount, avoidQuestions: sanitizedAvoidQuestions }),
            };
        }

        const cleaned = parsed
            .map((item, index) => cleanQuestion(item, role, difficulty, index))
            .filter(Boolean);

        const deduped = dedupeQuestions(cleaned, sanitizedAvoidQuestions).slice(0, safeCount);

        if (deduped.length < safeCount) {
            const fallback = buildFallbackQuestions({
                role,
                difficulty,
                count: safeCount - deduped.length,
                avoidQuestions: [...sanitizedAvoidQuestions, ...deduped.map((question) => question.question)],
            });
            return {
                source: 'mixed',
                questions: [...deduped, ...fallback],
            };
        }

        return {
            source: 'gemini',
            questions: deduped,
        };
    } catch {
        return {
            source: 'fallback',
            questions: buildFallbackQuestions({ role, difficulty, count: safeCount, avoidQuestions: sanitizedAvoidQuestions }),
        };
    } finally {
        clearTimeout(timerId);
    }
};

module.exports = {
    generateRoleQuiz,
};
