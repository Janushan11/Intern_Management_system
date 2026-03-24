import { useEffect, useMemo, useRef, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { RadioGroup, RadioGroupItem } from '../components/ui/radio-group';
import { Label } from '../components/ui/label';
import { Badge } from '../components/ui/badge';
import { Switch } from '../components/ui/switch';
import { Award, CheckCircle, XCircle, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { saveAssessmentResult, getMyAssessmentHistory } from '../services/api';
import { notifyError, notifySuccess, notifyWarning } from '../utils/toast';

const QUIZ_QUESTION_COUNT = 5;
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
    label: 'Software Engineering',
    description: 'Design, architecture, and development fundamentals.',
  },
  {
    key: 'ai',
    label: 'AI / ML Engineering',
    description: 'Models, data pipelines, and ML system concepts.',
  },
  {
    key: 'web',
    label: 'Web Development',
    description: 'Frontend, backend, and web performance skills.',
  },
  {
    key: 'data',
    label: 'Data Science',
    description: 'Analytics, statistics, and data tooling mastery.',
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
  const [usedQuestions, setUsedQuestions] = useState({});
  const [enableTimer, setEnableTimer] = useState(false);
  const [timeLeft, setTimeLeft] = useState(null);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [submitting, setSubmitting] = useState(false);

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

  const initializeQuiz = (role, nextDifficulty) => {
    const pool = QUESTION_BANK[role].filter((question) => question.difficulty === nextDifficulty);
    const key = `${role}:${nextDifficulty}`;
    const used = new Set(usedQuestions[key] ?? []);
    const available = pool.filter((question) => !used.has(question.id));
    const canUseAvailable = available.length >= QUIZ_QUESTION_COUNT;
    const selectionPool = canUseAvailable ? available : pool;
    const selected = shuffleArray(selectionPool).slice(0, QUIZ_QUESTION_COUNT);
    const newUsed = canUseAvailable
      ? [...used, ...selected.map((question) => question.id)]
      : selected.map((question) => question.id);

    setUsedQuestions((prev) => ({
      ...prev,
      [key]: newUsed,
    }));
    setQuizQuestions(selected);
    setCurrentIndex(0);
    setAnswers({});
    setCompleted(false);
    setDifficulty(nextDifficulty);
    setTimeLeft(enableTimer ? QUIZ_TIME_SECONDS : null);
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
    initializeQuiz(selectedRole, nextDifficulty);
  };

  const handleSwitchRole = () => {
    setSelectedRole(null);
    setCompleted(false);
    setQuizQuestions([]);
    setCurrentIndex(0);
    setAnswers({});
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

  return (
    <div className="py-12">
      <div className="container mx-auto px-4 max-w-5xl">
        <div className="mb-10 text-center">
          <h1 className="text-4xl font-bold text-[#1F2A37] mb-2">Skill Assessment</h1>
          <p className="text-xl text-[#5B667A]">
            Role-based quizzes with adaptive difficulty and instant analytics
          </p>
        </div>

        {!selectedRole && (
          <div className="space-y-10">
            <div className="grid gap-6 md:grid-cols-2">
              {ROLE_DEFS.map((role) => (
                <Card key={role.key} className="border-[#E2E8F0]">
                  <CardHeader>
                    <CardTitle className="text-2xl">{role.label}</CardTitle>
                    <CardDescription>{role.description}</CardDescription>
                  </CardHeader>
                  <CardContent className="flex items-center justify-between">
                    <div className="text-sm text-[#5B667A]">
                      Question bank with easy, medium, and hard levels
                    </div>
                    <Button
                      onClick={() => startRole(role.key)}
                      className="bg-[#18C08F] hover:bg-[#15a87c]"
                    >
                      Start Quiz
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>

            <Card>
              <CardHeader>
                <CardTitle className="text-2xl">Progress Tracking Dashboard</CardTitle>
                <CardDescription>Role-wise performance and skill balance</CardDescription>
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
                    <div key={role.key} className="rounded-xl border border-[#E2E8F0] p-4">
                      <div className="flex items-center justify-between">
                        <div className="font-semibold text-[#1F2A37]">{role.label}</div>
                        <Badge variant="outline" className="border-[#18C08F] text-[#18C08F]">
                          {progress.quizzesCompleted} quizzes
                        </Badge>
                      </div>
                      <div className="mt-3 text-sm text-[#5B667A]">
                        Average score: {avgScore}% | Points: {progress.points}
                      </div>
                      <div className="mt-4 flex flex-wrap gap-2">
                        {(roleStrong.length ? roleStrong : ['No strong areas yet']).map((tag) => (
                          <Badge key={`${role.key}-strong-${tag}`} className="bg-[#E8F6F1] text-[#137A5B]">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {(roleWeak.length ? roleWeak : ['No weak areas yet']).map((tag) => (
                          <Badge key={`${role.key}-weak-${tag}`} className="bg-[#FEF3F2] text-[#B42318]">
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

        {selectedRole && !completed && currentQuestion && (
          <Card>
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-4 mb-2">
                <div>
                  <CardDescription>
                    {currentRoleLabel} | {difficulty.toUpperCase()} | Question {currentIndex + 1} of{' '}
                    {quizQuestions.length}
                  </CardDescription>
                  <CardTitle className="text-2xl mt-2">{currentQuestion.question}</CardTitle>
                </div>
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2 text-sm">
                    <Switch checked={enableTimer} onCheckedChange={setEnableTimer} />
                    <span>Timer</span>
                  </div>
                  {timeLeft !== null && (
                    <Badge className="bg-[#1F2A37]">{formatTime(timeLeft)}</Badge>
                  )}
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <Badge className="bg-[#E8F6F1] text-[#137A5B]">{currentQuestion.type}</Badge>
                {currentQuestion.tags.map((tag) => (
                  <Badge key={tag} variant="outline">
                    {tag}
                  </Badge>
                ))}
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <RadioGroup
                value={answers[currentQuestion.id]?.toString() ?? ''}
                onValueChange={(value) =>
                  setAnswers((prev) => ({
                    ...prev,
                    [currentQuestion.id]: Number(value),
                  }))
                }
              >
                {currentQuestion.options.map((option, idx) => (
                  <div key={option} className="flex items-center space-x-3 border p-4 rounded-lg">
                    <RadioGroupItem value={idx.toString()} id={`option-${idx}`} />
                    <Label htmlFor={`option-${idx}`} className="flex-1 cursor-pointer">
                      {option}
                    </Label>
                  </div>
                ))}
              </RadioGroup>

              <div className="flex justify-between items-center pt-6">
            <Button variant="outline" onClick={handlePrevious} disabled={currentIndex === 0}>
              Previous
            </Button>
            <Button className="bg-[#18C08F] hover:bg-[#15a87c]" onClick={handleNext} disabled={submitting}>
              {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : (currentIndex === quizQuestions.length - 1 ? 'Finish Quiz' : 'Next Question')}
            </Button>
          </div>
        </CardContent>
      </Card>
        )}

        {selectedRole && completed && scoreSummary && currentProgress && (
          <div className="space-y-8">
            <Card>
              <CardContent className="text-center py-12">
                <Award className="h-20 w-20 text-[#18C08F] mx-auto mb-6" />
                <h2 className="text-3xl font-bold text-[#1F2A37] mb-2">Assessment Complete</h2>
                <p className="text-[#5B667A] mb-6">{currentRoleLabel} | {difficulty.toUpperCase()}</p>
                <div className="text-5xl font-bold text-[#18C08F] mb-4">
                  {scoreSummary.score}/{quizQuestions.length}
                </div>
                <div className="text-xl text-[#1F2A37] mb-6">
                  {scoreSummary.percent}% | {scoreSummary.passed ? 'Pass' : 'Fail'}
                </div>
                <div className="flex flex-wrap items-center justify-center gap-4 text-sm text-[#5B667A]">
                  <span>Total points: {currentProgress.points}</span>
                  <span>Level: {getLevel(currentProgress.points)}</span>
                </div>
                <div className="mt-8 flex flex-wrap justify-center gap-3">
                  <Button
                    onClick={handleNextQuiz}
                    className="bg-[#18C08F] hover:bg-[#15a87c]"
                  >
                    Start Next Quiz
                  </Button>
                  <Button variant="outline" onClick={handleSwitchRole}>
                    Switch Role
                  </Button>
                </div>
              </CardContent>
            </Card>

            <div className="grid gap-6 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>Skill Gap Analysis</CardTitle>
                  <CardDescription>Based on incorrect answers and topic tags</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  {weakTags.length ? (
                    weakTags.map((tag) => (
                      <div key={tag} className="flex items-center gap-2">
                        <XCircle className="h-5 w-5 text-[#B42318]" />
                        <span className="text-[#1F2A37]">Weak in {tag}</span>
                      </div>
                    ))
                  ) : (
                    <p className="text-[#5B667A]">No weak areas detected yet.</p>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Personalized Recommendations</CardTitle>
                  <CardDescription>Suggested topics to study next</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  {weakTags.length ? (
                    weakTags.map((tag) => (
                      <div key={tag} className="flex items-start gap-2">
                        <CheckCircle className="h-5 w-5 text-[#18C08F] mt-0.5" />
                        <span className="text-[#1F2A37]">
                          {RECOMMENDATIONS[tag] ?? `Focus on ${tag} fundamentals.`}
                        </span>
                      </div>
                    ))
                  ) : (
                    <p className="text-[#5B667A]">Keep practicing to unlock recommendations.</p>
                  )}
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Answer Review</CardTitle>
                <CardDescription>Correct answers vs your selections</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {quizQuestions.map((question, index) => {
                  const userAnswer = answers[question.id];
                  const isCorrect = userAnswer === question.correctIndex;
                  return (
                    <div
                      key={question.id}
                      className={`rounded-lg border p-4 ${
                        isCorrect ? 'border-[#18C08F]' : 'border-[#F04438]'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="font-semibold text-[#1F2A37]">
                          Q{index + 1}. {question.question}
                        </div>
                        {isCorrect ? (
                          <CheckCircle className="h-5 w-5 text-[#18C08F]" />
                        ) : (
                          <XCircle className="h-5 w-5 text-[#F04438]" />
                        )}
                      </div>
                      <div className="mt-2 text-sm text-[#5B667A]">
                        Your answer: {userAnswer === undefined ? 'No answer' : question.options[userAnswer]}
                      </div>
                      <div className="text-sm text-[#1F2A37]">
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
