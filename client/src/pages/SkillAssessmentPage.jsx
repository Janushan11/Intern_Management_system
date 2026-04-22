import { useEffect, useMemo, useRef, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { RadioGroup, RadioGroupItem } from '../components/ui/radio-group';
import { Label } from '../components/ui/label';
import { Badge } from '../components/ui/badge';
import { Switch } from '../components/ui/switch';
import { Award, CheckCircle, XCircle, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  saveAssessmentResult,
  getMyAssessmentHistory,
  getAssessmentAiRecommendations,
  generateAssessmentQuiz,
} from '../services/api';
import { notifyError, notifySuccess, notifyWarning } from '../utils/toast';

const QUIZ_QUESTION_COUNT = 10;
const QUIZ_TIME_SECONDS = 300;
const PASS_PERCENT = 60;

const ROLE_DEFS = [
  {
    key: 'cyber',
    label: 'Cyber Security',
    description: 'Defense, threats, and secure system practices.',
  },
  {
    key: 'software',
    label: 'Backend Developer',
    description: 'API design, architecture, and backend development fundamentals.',
  },
  {
    key: 'ai',
    label: 'AI / ML Engineering',
    description: 'Models, data pipelines, and ML system concepts.',
  },
  {
    key: 'web',
    label: 'Frontend Developer',
    description: 'UI engineering, React foundations, and web performance skills.',
  },
  {
    key: 'data',
    label: 'Data Analyst',
    description: 'Analytics, SQL, statistics, and data tooling mastery.',
  },
];

const QUESTION_BANK = {
  cyber: [
    {
      id: 'cy-e-1',
      role: 'cyber',
      difficulty: 'easy',
      type: 'mcq',
      question: 'Which control helps prevent unauthorized logins?',
      options: ['Input validation', 'Multi-factor authentication', 'Defragmentation', 'Compression'],
      correctIndex: 1,
      tags: ['Authentication', 'Access Control'],
    },
    {
      id: 'cy-e-2',
      role: 'cyber',
      difficulty: 'easy',
      type: 'true-false',
      question: 'A strong password should include a mix of letters, numbers, and symbols.',
      options: ['True', 'False'],
      correctIndex: 0,
      tags: ['Password Hygiene'],
    },
    {
      id: 'cy-e-3',
      role: 'cyber',
      difficulty: 'easy',
      type: 'mcq',
      question: 'What does VPN primarily provide?',
      options: ['Faster internet', 'Encrypted tunnel', 'File backup', 'Email filtering'],
      correctIndex: 1,
      tags: ['Networking', 'Encryption'],
    },
    {
      id: 'cy-m-1',
      role: 'cyber',
      difficulty: 'medium',
      type: 'scenario',
      question:
        'You notice repeated failed logins from a single IP. What is the best immediate action?',
      options: ['Ignore the logs', 'Block the IP temporarily', 'Disable MFA', 'Expose logs publicly'],
      correctIndex: 1,
      tags: ['Incident Response', 'Monitoring'],
    },
    {
      id: 'cy-m-2',
      role: 'cyber',
      difficulty: 'medium',
      type: 'mcq',
      question: 'Which tool category detects known malicious files?',
      options: ['IDS', 'Antivirus', 'DLP', 'SIEM'],
      correctIndex: 1,
      tags: ['Threat Detection'],
    },
    {
      id: 'cy-m-3',
      role: 'cyber',
      difficulty: 'medium',
      type: 'true-false',
      question: 'Least privilege means users get only the access they need to work.',
      options: ['True', 'False'],
      correctIndex: 0,
      tags: ['Access Control'],
    },
    {
      id: 'cy-h-1',
      role: 'cyber',
      difficulty: 'hard',
      type: 'scenario',
      question:
        'A web app is vulnerable to SQL injection. Which mitigation is most effective?',
      options: ['Client-side validation', 'Parameterized queries', 'Obfuscate SQL', 'Disable logs'],
      correctIndex: 1,
      tags: ['App Security', 'SQL Injection'],
    },
    {
      id: 'cy-h-2',
      role: 'cyber',
      difficulty: 'hard',
      type: 'mcq',
      question: 'Which framework is commonly used for threat modeling?',
      options: ['STRIDE', 'SCRUM', 'CMMI', 'Kanban'],
      correctIndex: 0,
      tags: ['Threat Modeling'],
    },
    {
      id: 'cy-h-3',
      role: 'cyber',
      difficulty: 'hard',
      type: 'scenario',
      question:
        'A zero-day exploit is announced. What is the best first step for a security team?',
      options: ['Ignore until next patch cycle', 'Assess exposure and apply mitigations', 'Disable all systems', 'Share the exploit'],
      correctIndex: 1,
      tags: ['Vulnerability Management'],
    },
  ],
  software: [
    {
      id: 'se-e-1',
      role: 'software',
      difficulty: 'easy',
      type: 'mcq',
      question: 'Which principle reduces tight coupling between modules?',
      options: ['Single Responsibility', 'Global State', 'Hardcoding', 'Duplication'],
      correctIndex: 0,
      tags: ['Design Principles'],
    },
    {
      id: 'se-e-2',
      role: 'software',
      difficulty: 'easy',
      type: 'true-false',
      question: 'Unit tests should validate small, isolated pieces of logic.',
      options: ['True', 'False'],
      correctIndex: 0,
      tags: ['Testing'],
    },
    {
      id: 'se-e-3',
      role: 'software',
      difficulty: 'easy',
      type: 'mcq',
      question: 'What does CI stand for?',
      options: ['Continuous Integration', 'Code Inspection', 'Central Interface', 'Continuous Internet'],
      correctIndex: 0,
      tags: ['DevOps'],
    },
    {
      id: 'se-m-1',
      role: 'software',
      difficulty: 'medium',
      type: 'scenario',
      question:
        'A service is slowing down under load. What is the best first step?',
      options: ['Add features', 'Profile and measure bottlenecks', 'Rewrite in a new language', 'Disable caching'],
      correctIndex: 1,
      tags: ['Performance'],
    },
    {
      id: 'se-m-2',
      role: 'software',
      difficulty: 'medium',
      type: 'mcq',
      question: 'Which data structure offers average O(1) lookups?',
      options: ['Array', 'Hash map', 'Linked list', 'Binary tree'],
      correctIndex: 1,
      tags: ['Data Structures'],
    },
    {
      id: 'se-m-3',
      role: 'software',
      difficulty: 'medium',
      type: 'true-false',
      question: 'Immutability can simplify reasoning in concurrent code.',
      options: ['True', 'False'],
      correctIndex: 0,
      tags: ['Concurrency'],
    },
    {
      id: 'se-h-1',
      role: 'software',
      difficulty: 'hard',
      type: 'scenario',
      question:
        'A microservice must remain available during deployments. Which strategy helps?',
      options: ['Blue-green deployment', 'Stop-the-world updates', 'Single server deploy', 'Disable health checks'],
      correctIndex: 0,
      tags: ['Architecture', 'DevOps'],
    },
    {
      id: 'se-h-2',
      role: 'software',
      difficulty: 'hard',
      type: 'mcq',
      question: 'What is the primary benefit of event-driven architecture?',
      options: ['Tighter coupling', 'Scalability and loose coupling', 'Fewer services', 'No monitoring'],
      correctIndex: 1,
      tags: ['Architecture'],
    },
    {
      id: 'se-h-3',
      role: 'software',
      difficulty: 'hard',
      type: 'scenario',
      question:
        'A large refactor is risky. What is the safest approach?',
      options: ['Big bang change', 'Incremental refactor with tests', 'Skip tests', 'Pause all releases'],
      correctIndex: 1,
      tags: ['Refactoring', 'Testing'],
    },
  ],
  ai: [
    {
      id: 'ai-e-1',
      role: 'ai',
      difficulty: 'easy',
      type: 'mcq',
      question: 'What is a feature in ML?',
      options: ['A model output', 'An input variable', 'A training error', 'A server'],
      correctIndex: 1,
      tags: ['ML Basics'],
    },
    {
      id: 'ai-e-2',
      role: 'ai',
      difficulty: 'easy',
      type: 'true-false',
      question: 'Overfitting means a model performs well on training data but poorly on new data.',
      options: ['True', 'False'],
      correctIndex: 0,
      tags: ['Model Evaluation'],
    },
    {
      id: 'ai-e-3',
      role: 'ai',
      difficulty: 'easy',
      type: 'mcq',
      question: 'Which task is supervised learning?',
      options: ['Clustering users', 'Predicting house prices', 'Dimensionality reduction', 'Topic modeling'],
      correctIndex: 1,
      tags: ['Learning Types'],
    },
    {
      id: 'ai-m-1',
      role: 'ai',
      difficulty: 'medium',
      type: 'scenario',
      question:
        'Your dataset is imbalanced. What is a good first fix?',
      options: ['Drop minority class', 'Use resampling or class weights', 'Ignore imbalance', 'Disable metrics'],
      correctIndex: 1,
      tags: ['Data Preparation'],
    },
    {
      id: 'ai-m-2',
      role: 'ai',
      difficulty: 'medium',
      type: 'mcq',
      question: 'Which metric is better for imbalanced classification?',
      options: ['Accuracy', 'F1-score', 'MSE', 'R-squared'],
      correctIndex: 1,
      tags: ['Model Evaluation'],
    },
    {
      id: 'ai-m-3',
      role: 'ai',
      difficulty: 'medium',
      type: 'true-false',
      question: 'Normalization scales features to a similar range.',
      options: ['True', 'False'],
      correctIndex: 0,
      tags: ['Feature Engineering'],
    },
    {
      id: 'ai-h-1',
      role: 'ai',
      difficulty: 'hard',
      type: 'scenario',
      question:
        'Model performance drops after deployment. What is the likely cause?',
      options: ['Data drift', 'More GPU memory', 'Lower latency', 'No logging'],
      correctIndex: 0,
      tags: ['MLOps', 'Monitoring'],
    },
    {
      id: 'ai-h-2',
      role: 'ai',
      difficulty: 'hard',
      type: 'mcq',
      question: 'Which technique reduces overfitting in neural networks?',
      options: ['Dropout', 'Batch size 1', 'Removing validation', 'Increasing learning rate'],
      correctIndex: 0,
      tags: ['Deep Learning'],
    },
    {
      id: 'ai-h-3',
      role: 'ai',
      difficulty: 'hard',
      type: 'scenario',
      question:
        'You need explainable predictions for a credit model. What approach helps?',
      options: ['SHAP values', 'Random initialization', 'More epochs', 'Hidden layers only'],
      correctIndex: 0,
      tags: ['Explainability'],
    },
  ],
  web: [
    {
      id: 'web-e-1',
      role: 'web',
      difficulty: 'easy',
      type: 'mcq',
      question: 'Which HTTP method is typically used to retrieve data?',
      options: ['GET', 'POST', 'PUT', 'DELETE'],
      correctIndex: 0,
      tags: ['HTTP'],
    },
    {
      id: 'web-e-2',
      role: 'web',
      difficulty: 'easy',
      type: 'true-false',
      question: 'CSS Flexbox is used for layout alignment.',
      options: ['True', 'False'],
      correctIndex: 0,
      tags: ['CSS'],
    },
    {
      id: 'web-e-3',
      role: 'web',
      difficulty: 'easy',
      type: 'mcq',
      question: 'Which tag is used to create a link in HTML?',
      options: ['<div>', '<a>', '<span>', '<p>'],
      correctIndex: 1,
      tags: ['HTML'],
    },
    {
      id: 'web-m-1',
      role: 'web',
      difficulty: 'medium',
      type: 'scenario',
      question:
        'A page loads slowly due to large images. What is the best fix?',
      options: ['Disable caching', 'Optimize and compress images', 'Remove all CSS', 'Use tables'],
      correctIndex: 1,
      tags: ['Performance'],
    },
    {
      id: 'web-m-2',
      role: 'web',
      difficulty: 'medium',
      type: 'mcq',
      question: 'Which hook runs after render in React?',
      options: ['useMemo', 'useEffect', 'useRef', 'useCallback'],
      correctIndex: 1,
      tags: ['React Hooks'],
    },
    {
      id: 'web-m-3',
      role: 'web',
      difficulty: 'medium',
      type: 'true-false',
      question: 'CORS is enforced by browsers, not servers.',
      options: ['True', 'False'],
      correctIndex: 0,
      tags: ['Security', 'HTTP'],
    },
    {
      id: 'web-h-1',
      role: 'web',
      difficulty: 'hard',
      type: 'scenario',
      question:
        'You need to store sensitive tokens in a web app. What is safest?',
      options: ['localStorage', 'HTTP-only secure cookies', 'URL query params', 'Session storage'],
      correctIndex: 1,
      tags: ['Security', 'Authentication'],
    },
    {
      id: 'web-h-2',
      role: 'web',
      difficulty: 'hard',
      type: 'mcq',
      question: 'What is a key benefit of server-side rendering?',
      options: ['Slower TTI', 'Better SEO and faster first paint', 'Less caching', 'No hydration'],
      correctIndex: 1,
      tags: ['Rendering', 'Performance'],
    },
    {
      id: 'web-h-3',
      role: 'web',
      difficulty: 'hard',
      type: 'scenario',
      question:
        'A React app re-renders too often. What is a common optimization?',
      options: ['Use memoization', 'Remove state', 'Disable keys', 'Always inline functions'],
      correctIndex: 0,
      tags: ['React Hooks', 'Performance'],
    },
  ],
  data: [
    {
      id: 'ds-e-1',
      role: 'data',
      difficulty: 'easy',
      type: 'mcq',
      question: 'Which chart is best for showing distribution?',
      options: ['Histogram', 'Pie chart', 'Line chart', 'Map'],
      correctIndex: 0,
      tags: ['Visualization'],
    },
    {
      id: 'ds-e-2',
      role: 'data',
      difficulty: 'easy',
      type: 'true-false',
      question: 'Mean is sensitive to outliers.',
      options: ['True', 'False'],
      correctIndex: 0,
      tags: ['Statistics'],
    },
    {
      id: 'ds-e-3',
      role: 'data',
      difficulty: 'easy',
      type: 'mcq',
      question: 'Which SQL clause filters rows?',
      options: ['WHERE', 'ORDER BY', 'GROUP BY', 'SELECT'],
      correctIndex: 0,
      tags: ['SQL'],
    },
    {
      id: 'ds-m-1',
      role: 'data',
      difficulty: 'medium',
      type: 'scenario',
      question:
        'A dataset has missing values. What is the best first step?',
      options: ['Drop all columns', 'Assess missingness pattern', 'Ignore it', 'Shuffle rows'],
      correctIndex: 1,
      tags: ['Data Cleaning'],
    },
    {
      id: 'ds-m-2',
      role: 'data',
      difficulty: 'medium',
      type: 'mcq',
      question: 'Which SQL join returns only matching rows?',
      options: ['LEFT JOIN', 'RIGHT JOIN', 'INNER JOIN', 'FULL JOIN'],
      correctIndex: 2,
      tags: ['SQL Joins'],
    },
    {
      id: 'ds-m-3',
      role: 'data',
      difficulty: 'medium',
      type: 'true-false',
      question: 'Standard deviation measures data spread.',
      options: ['True', 'False'],
      correctIndex: 0,
      tags: ['Statistics'],
    },
    {
      id: 'ds-h-1',
      role: 'data',
      difficulty: 'hard',
      type: 'scenario',
      question:
        'You need to compare two groups with non-normal distributions. What test fits?',
      options: ['t-test', 'Mann-Whitney U test', 'ANOVA', 'Chi-square only'],
      correctIndex: 1,
      tags: ['Statistics'],
    },
    {
      id: 'ds-h-2',
      role: 'data',
      difficulty: 'hard',
      type: 'mcq',
      question: 'Which technique reduces dimensionality while preserving variance?',
      options: ['PCA', 'One-hot encoding', 'Scaling', 'Binning'],
      correctIndex: 0,
      tags: ['Feature Engineering'],
    },
    {
      id: 'ds-h-3',
      role: 'data',
      difficulty: 'hard',
      type: 'scenario',
      question:
        'A dashboard shows inconsistent KPIs. What is the most likely issue?',
      options: ['Different data definitions', 'Too many colors', 'Fast queries', 'High refresh rate'],
      correctIndex: 0,
      tags: ['Data Governance'],
    },
  ],
};

const DIFFICULTY_ORDER = ['easy', 'medium', 'hard'];

const RECOMMENDATIONS = {
  'SQL Joins': 'Practice SQL joins with real datasets and query plans.',
  'React Hooks': 'Review React hook rules and build a custom hook.',
  'JavaScript Promises': 'Practice promise chaining and async/await patterns.',
  'Authentication': 'Study session management and token security.',
  'Performance': 'Profile bottlenecks and optimize critical paths.',
  'Data Cleaning': 'Work on missing data strategies and imputation.',
  'Statistics': 'Revisit hypothesis testing and distributions.',
  'ML Basics': 'Review supervised vs unsupervised learning fundamentals.',
  'Threat Modeling': 'Apply STRIDE to a sample architecture.',
};

const WEAK_EXPLANATIONS = {
  'Web Security': {
    explanation: 'You are likely missing key threat patterns like XSS/CSRF and token exposure risks.',
    impact: 'This can make user sessions and sensitive data vulnerable in real-world applications.',
    nextAction: 'Review secure headers, cookie strategy, and common frontend security attack vectors.',
  },
  Routing: {
    explanation: 'Your answers suggest weak understanding of route hierarchy and guarded navigation flows.',
    impact: 'Incorrect routing leads to broken user journeys and inconsistent application behavior.',
    nextAction: 'Practice nested routes, protected routes, and deep-link handling in a sample app.',
  },
  'React Hooks': {
    explanation: 'There may be confusion around dependencies, side effects, and memoization behavior.',
    impact: 'This often causes stale state bugs, unnecessary rerenders, and unstable UI performance.',
    nextAction: 'Refactor one feature with useEffect/useMemo/useCallback and validate dependency arrays.',
  },
};

const formatTime = (seconds) => {
  const minutes = Math.floor(seconds / 60);
  const remaining = seconds % 60;
  return `${minutes}:${remaining.toString().padStart(2, '0')}`;
};

const shuffleArray = (items) => {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

const getNextDifficulty = (current) => {
  const index = DIFFICULTY_ORDER.indexOf(current);
  return DIFFICULTY_ORDER[Math.min(index + 1, DIFFICULTY_ORDER.length - 1)];
};

const getLevel = (points) => {
  if (points >= 500) {
    return 'Advanced';
  }
  if (points >= 200) {
    return 'Intermediate';
  }
  return 'Beginner';
};

const getTopTags = (tagStats, mode) => {
  const entries = Object.entries(tagStats);
  if (!entries.length) {
    return [];
  }

  const scored = entries.map(([tag, stats]) => {
    const total = stats.correct + stats.incorrect;
    const ratio = total === 0 ? 0 : stats.correct / total;
    return {
      tag,
      total,
      ratio,
      incorrect: stats.incorrect,
    };
  });

  if (mode === 'weak') {
    return scored
      .filter((entry) => entry.incorrect > 0)
      .sort((a, b) => b.incorrect - a.incorrect)
      .slice(0, 3)
      .map((entry) => entry.tag);
  }

  return scored
    .filter((entry) => entry.total > 0)
    .sort((a, b) => b.ratio - a.ratio)
    .slice(0, 3)
    .map((entry) => entry.tag);
};

export default function SkillAssessmentPage() {
  const { user } = useAuth();
  const hasFetchedHistoryRef = useRef(false);
  const hasShownHistoryErrorRef = useRef(false);
  const [selectedRole, setSelectedRole] = useState(null);
  const [difficulty, setDifficulty] = useState('easy');
  const [quizQuestions, setQuizQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [completed, setCompleted] = useState(false);
  const [enableTimer, setEnableTimer] = useState(false);
  const [timeLeft, setTimeLeft] = useState(null);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [loadingQuiz, setLoadingQuiz] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [loadingAiInsights, setLoadingAiInsights] = useState(false);
  const [aiInsights, setAiInsights] = useState(null);
  const [aiError, setAiError] = useState('');
  const [quizHistoryByRole, setQuizHistoryByRole] = useState({});

  const [progressByRole, setProgressByRole] = useState(() => {
    return ROLE_DEFS.reduce((acc, role) => {
      acc[role.key] = {
        quizzesCompleted: 0,
        totalScore: 0,
        totalQuestions: 0,
        points: 0,
        tagStats: {},
      };
      return acc;
    }, {});
  });

  // Calculate stats from history on mount
  useEffect(() => {
    if (!user || hasFetchedHistoryRef.current) return;
    hasFetchedHistoryRef.current = true;

    const fetchHistory = async () => {
      setLoadingHistory(true);
      try {
        const { data } = await getMyAssessmentHistory();
        const newProgress = { ...progressByRole };
        
        data.forEach((assessment) => {
          const role = assessment.role;
          if (newProgress[role]) {
            newProgress[role].quizzesCompleted += 1;
            newProgress[role].totalScore += assessment.score;
            newProgress[role].totalQuestions += assessment.totalQuestions;
            newProgress[role].points += assessment.points;
            
            // Merge tag stats
            if (assessment.tagStats) {
              Object.entries(assessment.tagStats).forEach(([tag, stats]) => {
                const existing = newProgress[role].tagStats[tag] ?? { correct: 0, incorrect: 0 };
                newProgress[role].tagStats[tag] = {
                  correct: existing.correct + stats.correct,
                  incorrect: existing.incorrect + stats.incorrect,
                };
              });
            }
          }
        });
        setProgressByRole(newProgress);
      } catch (error) {
        console.error('Failed to fetch assessment history:', error);
        if (!hasShownHistoryErrorRef.current) {
          hasShownHistoryErrorRef.current = true;
          notifyError('Unable to fetch previous assessment results right now.', 'History load failed');
        }
      } finally {
        setLoadingHistory(false);
      }
    };
    fetchHistory();
  }, [user]);

  const currentRoleLabel = useMemo(() => {
    return ROLE_DEFS.find((role) => role.key === selectedRole)?.label ?? '';
  }, [selectedRole]);

  const currentQuestion = quizQuestions[currentIndex];

  const buildLocalFallbackQuiz = (role, nextDifficulty) => {
    const roleQuestions = shuffleArray(QUESTION_BANK[role] || []);
    if (!roleQuestions.length) {
      return [];
    }

    const selected = [];
    for (let i = 0; i < QUIZ_QUESTION_COUNT; i += 1) {
      const baseQuestion = roleQuestions[i % roleQuestions.length];
      selected.push({
        ...baseQuestion,
        id: `${baseQuestion.id}-fallback-${i}`,
        difficulty: nextDifficulty,
      });
    }

    return selected;
  };

  const initializeQuiz = async (role, nextDifficulty) => {
    const recentQuestions = (quizHistoryByRole[role] || []).slice(-12);
    setLoadingQuiz(true);
    setCompleted(false);
    setCurrentIndex(0);
    setAnswers({});
    setDifficulty(nextDifficulty);

    try {
      const { data } = await generateAssessmentQuiz({
        role,
        difficulty: nextDifficulty,
        count: QUIZ_QUESTION_COUNT,
        seed: `${role}-${nextDifficulty}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        avoidQuestions: recentQuestions,
      });

      const generatedQuestions = Array.isArray(data?.questions) ? data.questions : [];
      if (generatedQuestions.length < QUIZ_QUESTION_COUNT) {
        throw new Error('Insufficient questions generated');
      }

      setQuizQuestions(generatedQuestions.slice(0, QUIZ_QUESTION_COUNT));
      setQuizHistoryByRole((prev) => {
        const current = prev[role] || [];
        const next = [...current, ...generatedQuestions.map((question) => question.question)].slice(-40);
        return {
          ...prev,
          [role]: next,
        };
      });
      setTimeLeft(enableTimer ? QUIZ_TIME_SECONDS : null);
    } catch (error) {
      console.error('Failed to generate quiz:', error);
      const fallbackQuestions = buildLocalFallbackQuiz(role, nextDifficulty);
      if (!fallbackQuestions.length) {
        notifyError('No questions are available for this role right now.', 'Quiz unavailable');
      }
      setQuizQuestions(fallbackQuestions);
      setQuizHistoryByRole((prev) => {
        const current = prev[role] || [];
        const next = [...current, ...fallbackQuestions.map((question) => question.question)].slice(-40);
        return {
          ...prev,
          [role]: next,
        };
      });
      setTimeLeft(enableTimer ? QUIZ_TIME_SECONDS : null);
      notifyWarning('Using fallback questions because AI quiz generation is unavailable.', 'AI quiz unavailable');
    } finally {
      setLoadingQuiz(false);
    }
  };

  const startRole = (role) => {
    setSelectedRole(role);
    initializeQuiz(role, 'easy');
  };

  const updateProgress = async (score, questions) => {
    if (!selectedRole || !user) {
      return;
    }

    const newPoints = score * 10 + (score / questions.length >= 0.8 ? 20 : 0);
    const currentQuizTagStats = {};

    questions.forEach((question) => {
      question.tags.forEach((tag) => {
        const existing = currentQuizTagStats[tag] ?? { correct: 0, incorrect: 0 };
        const isCorrect = answers[question.id] === question.correctIndex;
        currentQuizTagStats[tag] = {
          correct: existing.correct + (isCorrect ? 1 : 0),
          incorrect: existing.incorrect + (isCorrect ? 0 : 1),
        };
      });
    });

    setSubmitting(true);
    try {
      await saveAssessmentResult({
        role: selectedRole,
        score,
        totalQuestions: questions.length,
        points: newPoints,
        tagStats: currentQuizTagStats,
      });

      // Update local state for immediate feedback
      setProgressByRole((prev) => {
        const current = prev[selectedRole];
        const updatedTagStats = { ...current.tagStats };

        Object.entries(currentQuizTagStats).forEach(([tag, stats]) => {
          const existing = updatedTagStats[tag] ?? { correct: 0, incorrect: 0 };
          updatedTagStats[tag] = {
            correct: existing.correct + stats.correct,
            incorrect: existing.incorrect + stats.incorrect,
          };
        });

        return {
          ...prev,
          [selectedRole]: {
            quizzesCompleted: current.quizzesCompleted + 1,
            totalScore: current.totalScore + score,
            totalQuestions: current.totalQuestions + questions.length,
            points: current.points + newPoints,
            tagStats: updatedTagStats,
          },
        };
      });
    } catch (error) {
      console.error('Failed to save assessment result:', error);
      notifyError('Failed to save your progress, but the quiz was completed locally.', 'Save failed');
    } finally {
      setSubmitting(false);
    }
  };

  const completeQuiz = (autoCompleted = false) => {
    if (completed || quizQuestions.length === 0) {
      return;
    }

    const score = quizQuestions.reduce((acc, question) => {
      return acc + (answers[question.id] === question.correctIndex ? 1 : 0);
    }, 0);

    setCompleted(true);
    updateProgress(score, quizQuestions);
    if (autoCompleted) {
      notifyWarning('Time is up. Your quiz was submitted automatically.', 'Quiz submitted');
    } else {
      notifySuccess(`Score: ${score}/${quizQuestions.length}`, 'Quiz completed');
    }
  };

  useEffect(() => {
    if (timeLeft === null || completed) {
      return;
    }
    if (timeLeft <= 0) {
      completeQuiz(true);
      return;
    }

    const timerId = window.setTimeout(() => {
      setTimeLeft((prev) => (prev === null ? null : prev - 1));
    }, 1000);

    return () => window.clearTimeout(timerId);
  }, [timeLeft, completed]);

  useEffect(() => {
    if (!selectedRole || completed || quizQuestions.length === 0) {
      setTimeLeft(null);
      return;
    }
    if (enableTimer) {
      setTimeLeft((prev) => prev ?? QUIZ_TIME_SECONDS);
    } else {
      setTimeLeft(null);
    }
  }, [enableTimer, selectedRole, completed, quizQuestions.length]);

  const handleNext = () => {
    if (!currentQuestion) {
      return;
    }
    if (answers[currentQuestion.id] === undefined) {
      notifyWarning('Please select an answer before moving on.', 'Answer required');
      return;
    }
    if (currentIndex < quizQuestions.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      completeQuiz();
    }
  };

  const handlePrevious = () => {
    setCurrentIndex((prev) => Math.max(prev - 1, 0));
  };

  const handleNextQuiz = () => {
    if (!selectedRole) {
      return;
    }
    const nextDifficulty = getNextDifficulty(difficulty);
    setAiInsights(null);
    setAiError('');
    initializeQuiz(selectedRole, nextDifficulty);
  };

  const handleSwitchRole = () => {
    setSelectedRole(null);
    setCompleted(false);
    setQuizQuestions([]);
    setCurrentIndex(0);
    setAnswers({});
    setAiInsights(null);
    setAiError('');
  };

  const scoreSummary = useMemo(() => {
    if (!completed) {
      return null;
    }
    const score = quizQuestions.reduce((acc, question) => {
      return acc + (answers[question.id] === question.correctIndex ? 1 : 0);
    }, 0);
    const percent = quizQuestions.length
      ? Math.round((score / quizQuestions.length) * 100)
      : 0;
    return {
      score,
      percent,
      passed: percent >= PASS_PERCENT,
    };
  }, [completed, quizQuestions, answers]);

  const currentProgress = selectedRole ? progressByRole[selectedRole] : null;
  const weakTags = currentProgress ? getTopTags(currentProgress.tagStats, 'weak') : [];
  const strongTags = currentProgress ? getTopTags(currentProgress.tagStats, 'strong') : [];
  const weakAreaInsights = useMemo(() => {
    const aiWeakMap = Array.isArray(aiInsights?.weakAreaInsights)
      ? aiInsights.weakAreaInsights.reduce((acc, item) => {
          const topic = String(item?.topic || '').trim();
          if (!topic) {
            return acc;
          }

          acc[topic] = {
            explanation: String(item?.explanation || '').trim(),
            impact: String(item?.impact || '').trim(),
            nextAction: String(item?.nextAction || '').trim(),
          };
          return acc;
        }, {})
      : {};

    return weakTags.map((tag) => {
      const aiValue = aiWeakMap[tag];
      const fallback = WEAK_EXPLANATIONS[tag] || {
        explanation: `Assessment signals indicate weaker confidence in ${tag}.`,
        impact: `This can reduce your speed and quality when ${tag}-related tasks are assigned.`,
        nextAction: `Complete one focused practice exercise and reattempt a ${tag} quiz section.`,
      };

      return {
        topic: tag,
        explanation: aiValue?.explanation || fallback.explanation,
        impact: aiValue?.impact || fallback.impact,
        nextAction: aiValue?.nextAction || fallback.nextAction,
      };
    });
  }, [weakTags, aiInsights?.weakAreaInsights]);
  const weakTagsSignature = weakTags.join('|');
  const strongTagsSignature = strongTags.join('|');

  useEffect(() => {
    if (!selectedRole || !completed || !scoreSummary || !currentProgress) {
      return;
    }

    const loadAiInsights = async () => {
      setLoadingAiInsights(true);
      setAiError('');

      try {
        const { data } = await getAssessmentAiRecommendations({
          role: selectedRole,
          scorePercent: scoreSummary.percent,
          weakTags,
          strongTags,
        });
        setAiInsights(data || null);
      } catch (error) {
        console.error('Failed to fetch AI recommendations:', error);
        setAiError('AI recommendations are temporarily unavailable. Showing local recommendations.');
        setAiInsights(null);
      } finally {
        setLoadingAiInsights(false);
      }
    };

    loadAiInsights();
  }, [selectedRole, completed, scoreSummary?.percent, weakTagsSignature, strongTagsSignature]);

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,#d1fae5_0,#f8fafc_45%,#e2e8f0_100%)] py-10 sm:py-14">
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
        <div className="relative overflow-hidden rounded-3xl border border-white/70 bg-white/85 p-6 shadow-[0_20px_70px_-35px_rgba(15,23,42,0.35)] backdrop-blur md:p-10">
          <div className="pointer-events-none absolute -right-16 -top-16 h-52 w-52 rounded-full bg-emerald-200/50 blur-3xl" />
          <div className="pointer-events-none absolute -left-20 bottom-0 h-44 w-44 rounded-full bg-cyan-200/50 blur-3xl" />
          <p className="text-xs font-black uppercase tracking-[0.35em] text-emerald-600">Assessment Hub</p>
          <h1 className="mt-3 text-3xl font-black tracking-tight text-slate-900 sm:text-5xl">Skill Assessment</h1>
          <p className="mt-3 max-w-3xl text-sm font-medium text-slate-600 sm:text-lg">
            Domain-based and role-based quizzes with instant scoring, weak-area detection, and AI-generated learning recommendations.
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            <Badge className="bg-emerald-600/95 px-3 py-1 text-white">Real-Time Feedback</Badge>
            <Badge className="bg-slate-900/95 px-3 py-1 text-white">Role-Based Paths</Badge>
            <Badge className="bg-cyan-600/95 px-3 py-1 text-white">AI Assist</Badge>
          </div>
        </div>

        {!selectedRole && (
          <div className="mt-8 space-y-8">
            <div className="grid gap-5 md:grid-cols-2">
              {ROLE_DEFS.map((role) => (
                <Card
                  key={role.key}
                  className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white/90 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
                >
                  <div className="absolute right-0 top-0 h-24 w-24 translate-x-8 -translate-y-8 rounded-full bg-emerald-100/70" />
                  <CardHeader className="relative">
                    <CardTitle className="text-2xl font-black text-slate-900">{role.label}</CardTitle>
                    <CardDescription className="text-sm text-slate-600">{role.description}</CardDescription>
                  </CardHeader>
                  <CardContent className="relative flex items-center justify-between gap-3">
                    <div className="text-sm font-medium text-slate-500">Easy, medium, and hard quiz levels</div>
                    <Button
                      onClick={() => startRole(role.key)}
                      className="rounded-xl bg-emerald-600 px-5 font-bold hover:bg-emerald-700"
                    >
                      Start Quiz
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>

            <Card className="rounded-2xl border-slate-200 bg-white/95">
              <CardHeader>
                <CardTitle className="text-2xl font-black text-slate-900">Progress Tracking Dashboard</CardTitle>
                <CardDescription className="text-sm text-slate-600">
                  Role-wise performance with strong and weak skill indicators
                </CardDescription>
              </CardHeader>
              <CardContent className="grid gap-4 md:grid-cols-2">
                {ROLE_DEFS.map((role) => {
                  const progress = progressByRole[role.key];
                  const avgScore = progress.totalQuestions
                    ? Math.round((progress.totalScore / progress.totalQuestions) * 100)
                    : 0;
                  const roleWeak = getTopTags(progress.tagStats, 'weak');
                  const roleStrong = getTopTags(progress.tagStats, 'strong');

                  return (
                    <div key={role.key} className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                      <div className="flex items-center justify-between gap-3">
                        <p className="font-bold text-slate-900">{role.label}</p>
                        <Badge variant="outline" className="border-emerald-500 text-emerald-700">
                          {progress.quizzesCompleted} quizzes
                        </Badge>
                      </div>
                      <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-200">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-cyan-500"
                          style={{ width: `${Math.min(Math.max(avgScore, 0), 100)}%` }}
                        />
                      </div>
                      <div className="mt-3 flex items-center justify-between text-sm font-semibold text-slate-600">
                        <span>Average score: {avgScore}%</span>
                        <span>Points: {progress.points}</span>
                      </div>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {(roleStrong.length ? roleStrong : ['No strong areas yet']).map((tag) => (
                          <Badge key={`${role.key}-strong-${tag}`} className="bg-emerald-100 text-emerald-800">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {(roleWeak.length ? roleWeak : ['No weak areas yet']).map((tag) => (
                          <Badge key={`${role.key}-weak-${tag}`} className="bg-rose-100 text-rose-700">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          </div>
        )}

        {selectedRole && !completed && loadingQuiz && (
          <Card className="mt-8 rounded-2xl border-slate-200 bg-white/95">
            <CardContent className="flex items-center justify-center gap-3 py-10 text-slate-600">
              <Loader2 className="h-5 w-5 animate-spin" />
              Generating a fresh {QUIZ_QUESTION_COUNT}-question quiz for {currentRoleLabel}...
            </CardContent>
          </Card>
        )}

        {selectedRole && !completed && !loadingQuiz && currentQuestion && (
          <Card className="mt-8 overflow-hidden rounded-2xl border-slate-200 bg-white/95">
            <CardHeader className="border-b border-slate-100 bg-gradient-to-r from-slate-50 to-emerald-50/60">
              <div className="mb-2 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <CardDescription className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    {currentRoleLabel} | {difficulty.toUpperCase()} | Question {currentIndex + 1} of {quizQuestions.length}
                  </CardDescription>
                  <CardTitle className="mt-2 text-2xl font-black text-slate-900">{currentQuestion.question}</CardTitle>
                </div>
                <div className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white px-3 py-2">
                  <div className="flex items-center gap-2 text-sm font-semibold text-slate-600">
                    <Switch checked={enableTimer} onCheckedChange={setEnableTimer} />
                    <span>Timer</span>
                  </div>
                  {timeLeft !== null && <Badge className="bg-slate-900 text-white">{formatTime(timeLeft)}</Badge>}
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <Badge className="bg-emerald-100 text-emerald-800">{currentQuestion.type}</Badge>
                {currentQuestion.tags.map((tag) => (
                  <Badge key={tag} variant="outline" className="border-slate-300 text-slate-600">
                    {tag}
                  </Badge>
                ))}
              </div>
            </CardHeader>

            <CardContent className="space-y-5 p-6">
              <RadioGroup
                value={answers[currentQuestion.id]?.toString() ?? ''}
                onValueChange={(value) =>
                  setAnswers((prev) => ({
                    ...prev,
                    [currentQuestion.id]: Number(value),
                  }))
                }
              >
                {currentQuestion.options.map((option, idx) => {
                  const isSelected = answers[currentQuestion.id] === idx;
                  return (
                    <div
                      key={option}
                      className={`flex items-center gap-3 rounded-xl border p-4 transition-all ${
                        isSelected ? 'border-emerald-500 bg-emerald-50 shadow-sm' : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    >
                      <RadioGroupItem value={idx.toString()} id={`option-${idx}`} />
                      <Label htmlFor={`option-${idx}`} className="flex-1 cursor-pointer text-sm font-semibold text-slate-700">
                        {option}
                      </Label>
                    </div>
                  );
                })}
              </RadioGroup>

              <div className="flex items-center justify-between pt-2">
                <Button variant="outline" onClick={handlePrevious} disabled={currentIndex === 0} className="rounded-xl border-slate-300">
                  Previous
                </Button>
                <Button className="rounded-xl bg-emerald-600 hover:bg-emerald-700" onClick={handleNext} disabled={submitting}>
                  {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : currentIndex === quizQuestions.length - 1 ? 'Finish Quiz' : 'Next Question'}
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {selectedRole && completed && scoreSummary && currentProgress && (
          <div className="mt-8 space-y-6">
            <Card className="overflow-hidden rounded-2xl border-slate-200 bg-white">
              <CardContent className="relative py-12 text-center">
                <div className="pointer-events-none absolute left-1/2 top-0 h-32 w-32 -translate-x-1/2 rounded-full bg-emerald-100 blur-3xl" />
                <Award className="mx-auto mb-5 h-20 w-20 text-emerald-600" />
                <h2 className="text-3xl font-black text-slate-900">Assessment Complete</h2>
                <p className="mt-1 text-sm font-semibold uppercase tracking-wide text-slate-500">
                  {currentRoleLabel} | {difficulty.toUpperCase()}
                </p>
                <div className="mt-5 text-5xl font-black text-emerald-600">
                  {scoreSummary.score}/{quizQuestions.length}
                </div>
                <div className="mt-2 text-lg font-semibold text-slate-700">
                  {scoreSummary.percent}% | {scoreSummary.passed ? 'Pass' : 'Fail'}
                </div>
                <div className="mt-5 flex flex-wrap items-center justify-center gap-3 text-sm font-semibold text-slate-600">
                  <span className="rounded-full bg-slate-100 px-4 py-2">Total points: {currentProgress.points}</span>
                  <span className="rounded-full bg-slate-100 px-4 py-2">Level: {getLevel(currentProgress.points)}</span>
                </div>
                <div className="mt-8 flex flex-wrap justify-center gap-3">
                  <Button onClick={handleNextQuiz} className="rounded-xl bg-emerald-600 hover:bg-emerald-700">
                    Start Next Quiz
                  </Button>
                  <Button variant="outline" onClick={handleSwitchRole} className="rounded-xl border-slate-300">
                    Switch Role
                  </Button>
                </div>
              </CardContent>
            </Card>

            <div className="grid gap-5 md:grid-cols-2">
              <Card className="rounded-2xl border-slate-200 bg-white/95">
                <CardHeader>
                  <CardTitle className="font-black text-slate-900">Skill Gap Analysis</CardTitle>
                  <CardDescription>AI explains why each weak area matters and what to improve next</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  {weakAreaInsights.length ? (
                    weakAreaInsights.map((item) => (
                      <div key={item.topic} className="rounded-lg border border-rose-200 bg-rose-50/60 p-3">
                        <div className="flex items-center gap-2">
                          <XCircle className="h-5 w-5 text-rose-600" />
                          <span className="text-sm font-semibold text-slate-700">Weak in {item.topic}</span>
                        </div>
                        <p className="mt-2 text-xs font-medium text-slate-600">Why: {item.explanation}</p>
                        <p className="mt-1 text-xs font-medium text-slate-600">Impact: {item.impact}</p>
                        <p className="mt-1 text-xs font-semibold text-rose-700">Next: {item.nextAction}</p>
                      </div>
                    ))
                  ) : (
                    <p className="text-sm font-medium text-slate-500">No weak areas detected yet.</p>
                  )}
                </CardContent>
              </Card>

              <Card className="rounded-2xl border-slate-200 bg-white/95">
                <CardHeader>
                  <CardTitle className="font-black text-slate-900">Personalized Recommendations</CardTitle>
                  <CardDescription>AI-generated learning actions based on your performance</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  {loadingAiInsights && (
                    <div className="flex items-center gap-2 text-sm font-semibold text-slate-600">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Generating AI study recommendations...
                    </div>
                  )}

                  {!loadingAiInsights && aiError && <p className="text-sm font-medium text-rose-700">{aiError}</p>}

                  {!loadingAiInsights && aiInsights?.summary && (
                    <p className="text-sm font-medium text-slate-700">{aiInsights.summary}</p>
                  )}

                  {!loadingAiInsights && aiInsights?.recommendations?.length
                    ? aiInsights.recommendations.map((item, index) => (
                        <div key={`${item.topic}-${index}`} className="rounded-lg border border-slate-200 bg-slate-50/70 p-3">
                          <div className="text-xs font-black uppercase tracking-wide text-emerald-700">{item.topic}</div>
                          <div className="mt-1 text-sm font-semibold text-slate-800">{item.action}</div>
                          <div className="mt-1 text-xs font-medium text-slate-500">{item.reason}</div>
                        </div>
                      ))
                    : !loadingAiInsights &&
                      weakTags.length &&
                      weakTags.map((tag) => (
                        <div key={tag} className="flex items-start gap-2 rounded-lg border border-slate-200 bg-slate-50/70 p-3">
                          <CheckCircle className="mt-0.5 h-5 w-5 text-emerald-600" />
                          <span className="text-sm font-semibold text-slate-700">
                            {RECOMMENDATIONS[tag] ?? `Focus on ${tag} fundamentals.`}
                          </span>
                        </div>
                      ))}

                  {!loadingAiInsights && !weakTags.length && !aiInsights?.recommendations?.length && (
                    <p className="text-sm font-medium text-slate-500">Keep practicing to unlock recommendations.</p>
                  )}
                </CardContent>
              </Card>
            </div>

            <Card className="rounded-2xl border-slate-200 bg-white/95">
              <CardHeader>
                <CardTitle className="font-black text-slate-900">7-Day Improvement Plan</CardTitle>
                <CardDescription>Actionable next steps to improve internship readiness</CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                {loadingAiInsights && (
                  <div className="flex items-center gap-2 text-sm font-semibold text-slate-600">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Building your study plan...
                  </div>
                )}
                {!loadingAiInsights && aiInsights?.studyPlan?.length
                  ? aiInsights.studyPlan.map((step, index) => (
                      <div key={`${step}-${index}`} className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 text-sm font-semibold text-slate-700">
                        {index + 1}. {step}
                      </div>
                    ))
                  : !loadingAiInsights &&
                    [
                      `Day 1-2: review weak areas (${weakTags.join(', ') || 'mixed fundamentals'}) with notes and examples.`,
                      'Day 3-4: complete timed quizzes and write short explanations for wrong answers.',
                      'Day 5-7: build one mini project task aligned to your selected role and reattempt a quiz.',
                    ].map((step, index) => (
                      <div key={`${step}-${index}`} className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 text-sm font-semibold text-slate-700">
                        {index + 1}. {step}
                      </div>
                    ))}
              </CardContent>
            </Card>

            <Card className="rounded-2xl border-slate-200 bg-white/95">
              <CardHeader>
                <CardTitle className="font-black text-slate-900">Answer Review</CardTitle>
                <CardDescription>Correct answers vs your selections</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {quizQuestions.map((question, index) => {
                  const userAnswer = answers[question.id];
                  const isCorrect = userAnswer === question.correctIndex;
                  return (
                    <div
                      key={question.id}
                      className={`rounded-xl border p-4 ${
                        isCorrect ? 'border-emerald-200 bg-emerald-50/50' : 'border-rose-200 bg-rose-50/50'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="font-semibold text-slate-800">
                          Q{index + 1}. {question.question}
                        </div>
                        {isCorrect ? (
                          <CheckCircle className="h-5 w-5 shrink-0 text-emerald-600" />
                        ) : (
                          <XCircle className="h-5 w-5 shrink-0 text-rose-600" />
                        )}
                      </div>
                      <div className="mt-2 text-sm font-medium text-slate-600">
                        Your answer: {userAnswer === undefined ? 'No answer' : question.options[userAnswer]}
                      </div>
                      <div className="text-sm font-semibold text-slate-800">
                        Correct answer: {question.options[question.correctIndex]}
                      </div>
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
