const DEFAULT_MODEL = process.env.GEMINI_MODEL || 'gemini-1.5-flash';

const FALLBACK_RECOMMENDATIONS = {
    'SQL Joins': 'Build 10 SQL join queries across inner, left, right, and aggregate patterns.',
    'React Hooks': 'Create one custom hook and refactor two components to use it safely.',
    Authentication: 'Review token lifecycle, refresh handling, and secure cookie strategy.',
    Performance: 'Run profiling on one feature and remove the top two render or query bottlenecks.',
    'Data Cleaning': 'Practice handling nulls, outliers, and type inconsistencies on a real dataset.',
    Statistics: 'Revise hypothesis tests, confidence intervals, and distribution assumptions.',
    'ML Basics': 'Rebuild a small model pipeline from preprocessing to evaluation metrics.',
    'Threat Modeling': 'Apply STRIDE on one architecture diagram and propose concrete mitigations.',
    Testing: 'Write focused unit tests for business logic and one integration test for a flow.',
};

const normalizeTags = (tags) => {
    if (!Array.isArray(tags)) {
        return [];
    }

    return tags
        .map((tag) => String(tag || '').trim())
        .filter(Boolean)
        .slice(0, 8);
};

const parseJsonFromText = (text) => {
    if (!text) {
        return null;
    }

    try {
        return JSON.parse(text);
    } catch (_) {
        const match = String(text).match(/\{[\s\S]*\}/);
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

const buildFallbackPlan = ({ roleLabel, scorePercent, weakTags, strongTags }) => {
    const prioritizedWeakTags = weakTags.slice(0, 3);
    const recommendations = prioritizedWeakTags.length
        ? prioritizedWeakTags.map((tag) => ({
            topic: tag,
            action: FALLBACK_RECOMMENDATIONS[tag] || `Practice core concepts and applied tasks in ${tag}.`,
            reason: 'This topic had lower accuracy in your latest assessments.',
        }))
        : [
            {
                topic: 'Consistency',
                action: 'Keep practicing mixed-difficulty quizzes to maintain your momentum.',
                reason: 'No major weak area was detected in this run.',
            },
        ];

    const summary = prioritizedWeakTags.length
        ? `Your ${roleLabel} readiness is ${scorePercent}%. Focus first on ${prioritizedWeakTags.join(', ')}.`
        : `Your ${roleLabel} readiness is ${scorePercent}%. Keep strengthening breadth and speed across topics.`;

    const studyPlan = [
        `Day 1-2: review weak topics (${prioritizedWeakTags.join(', ') || 'mixed fundamentals'}) with notes and mini exercises.`,
        'Day 3-4: solve timed quiz sets and explain each wrong answer in one sentence.',
        `Day 5: build one mini task in ${roleLabel} scope and document what improved.`,
    ];

    return {
        summary,
        recommendations,
        studyPlan,
        strengths: strongTags.slice(0, 3),
        source: 'rule-based',
    };
};

const generateAssessmentInsights = async ({ roleLabel, scorePercent, weakTags, strongTags }) => {
    const normalizedWeakTags = normalizeTags(weakTags);
    const normalizedStrongTags = normalizeTags(strongTags);
    const apiKey = String(process.env.GEMINI_API_KEY || '').trim();

    if (!apiKey) {
        return buildFallbackPlan({
            roleLabel,
            scorePercent,
            weakTags: normalizedWeakTags,
            strongTags: normalizedStrongTags,
        });
    }

    const prompt = [
        'You are a technical internship readiness coach.',
        'Return strict JSON only with this shape:',
        '{',
        '  "summary": string,',
        '  "recommendations": [{"topic": string, "action": string, "reason": string}],',
        '  "studyPlan": string[],',
        '  "strengths": string[]',
        '}',
        `Role: ${roleLabel}`,
        `ScorePercent: ${scorePercent}`,
        `WeakTags: ${normalizedWeakTags.join(', ') || 'none'}`,
        `StrongTags: ${normalizedStrongTags.join(', ') || 'none'}`,
        'Constraints:',
        '- Keep summary under 35 words.',
        '- Provide 3 recommendations maximum.',
        '- Provide 3 to 5 studyPlan items.',
        '- Use concise, practical actions suitable for university interns.',
    ].join('\n');

    const controller = new AbortController();
    const timerId = setTimeout(() => controller.abort(), 10000);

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
                        temperature: 0.3,
                        maxOutputTokens: 600,
                        responseMimeType: 'application/json',
                    },
                }),
            }
        );

        const payload = await response.json();
        const text = payload?.candidates?.[0]?.content?.parts?.[0]?.text || '';
        const parsed = parseJsonFromText(text);

        if (!response.ok || !parsed || typeof parsed !== 'object') {
            return buildFallbackPlan({
                roleLabel,
                scorePercent,
                weakTags: normalizedWeakTags,
                strongTags: normalizedStrongTags,
            });
        }

        return {
            summary: String(parsed.summary || '').trim() || `Your ${roleLabel} readiness is ${scorePercent}%.`,
            recommendations: Array.isArray(parsed.recommendations)
                ? parsed.recommendations.slice(0, 3).map((item) => ({
                    topic: String(item?.topic || 'General').trim(),
                    action: String(item?.action || 'Practice fundamentals.').trim(),
                    reason: String(item?.reason || 'Identified by assessment signal.').trim(),
                }))
                : [],
            studyPlan: Array.isArray(parsed.studyPlan)
                ? parsed.studyPlan.slice(0, 5).map((item) => String(item || '').trim()).filter(Boolean)
                : [],
            strengths: Array.isArray(parsed.strengths)
                ? parsed.strengths.slice(0, 4).map((item) => String(item || '').trim()).filter(Boolean)
                : normalizedStrongTags,
            source: 'gemini',
        };
    } catch {
        return buildFallbackPlan({
            roleLabel,
            scorePercent,
            weakTags: normalizedWeakTags,
            strongTags: normalizedStrongTags,
        });
    } finally {
        clearTimeout(timerId);
    }
};

module.exports = {
    generateAssessmentInsights,
};
