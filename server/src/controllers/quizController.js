const Quiz = require('../models/Quiz');
const QuizAttempt = require('../models/QuizAttempt');

// POST /api/quiz
const createQuiz = async (req, res) => {
  try {
    const quiz = await Quiz.create({ ...req.body, createdBy: req.user._id });
    res.status(201).json(quiz);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/quiz
const getQuizzes = async (_req, res) => {
  try {
    const quizzes = await Quiz.find().populate('createdBy', 'name').select('-questions.correctAnswer');
    res.json(quizzes);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/quiz/:id
const getQuiz = async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id).populate('createdBy', 'name');
    if (!quiz) return res.status(404).json({ message: 'Quiz not found' });
    // Hide correct answers for non-admins
    if (req.user && req.user.role === 'admin') return res.json(quiz);
    const sanitized = quiz.toObject();
    sanitized.questions = sanitized.questions.map(({ correctAnswer: _ca, ...q }) => q);
    res.json(sanitized);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/quiz/:id/attempt
const attemptQuiz = async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) return res.status(404).json({ message: 'Quiz not found' });
    const { answers } = req.body;
    if (!Array.isArray(answers) || answers.length !== quiz.questions.length) {
      return res.status(400).json({ message: 'Answers count mismatch' });
    }
    let score = 0;
    const weakAreas = [];
    quiz.questions.forEach((q, i) => {
      if (answers[i] === q.correctAnswer) {
        score += 1;
      } else if (q.topic && !weakAreas.includes(q.topic)) {
        weakAreas.push(q.topic);
      }
    });
    const attempt = await QuizAttempt.create({
      student: req.user._id,
      quiz: quiz._id,
      answers,
      score,
      weakAreas
    });
    res.status(201).json({ score, total: quiz.questions.length, weakAreas, attempt });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/quiz/attempts/me
const myAttempts = async (req, res) => {
  try {
    const attempts = await QuizAttempt.find({ student: req.user._id })
      .populate('quiz', 'title domain')
      .sort({ completedAt: -1 });
    res.json(attempts);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { createQuiz, getQuizzes, getQuiz, attemptQuiz, myAttempts };
