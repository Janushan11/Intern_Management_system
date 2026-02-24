require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const User = require('./models/User');
const JobPost = require('./models/JobPost');
const Quiz = require('./models/Quiz');
const QuizAttempt = require('./models/QuizAttempt');
const DiaryEntry = require('./models/DiaryEntry');
const Leave = require('./models/Leave');
const WeeklyProgress = require('./models/WeeklyProgress');
const Feedback = require('./models/Feedback');
const Blog = require('./models/Blog');
const Comment = require('./models/Comment');
const CV = require('./models/CV');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/skillnest';

async function seed() {
  await mongoose.connect(MONGO_URI);
  console.log('Connected to MongoDB');

  // Clear all collections
  await Promise.all([
    User.deleteMany({}), JobPost.deleteMany({}), Quiz.deleteMany({}),
    QuizAttempt.deleteMany({}), DiaryEntry.deleteMany({}), Leave.deleteMany({}),
    WeeklyProgress.deleteMany({}), Feedback.deleteMany({}),
    Blog.deleteMany({}), Comment.deleteMany({}), CV.deleteMany({})
  ]);
  console.log('Cleared existing data');

  const hash = (pw) => bcrypt.hash(pw, 12);

  // ── Users ────────────────────────────────────────────────────────────────────
  const [adminPw, comp1Pw, comp2Pw, s1Pw, s2Pw, s3Pw, sv1Pw, sv2Pw] = await Promise.all([
    hash('admin123'), hash('company123'), hash('company123'),
    hash('student123'), hash('student123'), hash('student123'),
    hash('super123'), hash('super123')
  ]);

  const [admin, company1, company2, student1, student2, student3, supervisor1, supervisor2] =
    await User.insertMany([
      { name: 'Admin User', email: 'admin@skillnest.com', password: adminPw, role: 'admin', isApproved: true },
      { name: 'TechCorp HR', email: 'hr@techcorp.com', password: comp1Pw, role: 'company', isApproved: true, companyName: 'TechCorp Solutions' },
      { name: 'InnoSoft HR', email: 'hr@innosoft.com', password: comp2Pw, role: 'company', isApproved: true, companyName: 'InnoSoft Labs' },
      { name: 'Alice Johnson', email: 'alice@student.com', password: s1Pw, role: 'student', isApproved: true },
      { name: 'Bob Smith', email: 'bob@student.com', password: s2Pw, role: 'student', isApproved: true },
      { name: 'Carol White', email: 'carol@student.com', password: s3Pw, role: 'student', isApproved: false },
      { name: 'Dr. Mark Evans', email: 'mark@supervisor.com', password: sv1Pw, role: 'supervisor', isApproved: true },
      { name: 'Prof. Sarah Lee', email: 'sarah@supervisor.com', password: sv2Pw, role: 'supervisor', isApproved: true }
    ]);

  console.log('Users created');

  // ── Job Posts ─────────────────────────────────────────────────────────────────
  const [job1, job2, job3] = await JobPost.insertMany([
    {
      title: 'Frontend Developer Intern',
      description: 'Work on React-based web applications, collaborate with the design team, and implement responsive UIs.',
      duration: '3 months',
      requiredSkills: ['React', 'JavaScript', 'CSS', 'HTML'],
      deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      company: company1._id,
      status: 'open',
      applicants: [
        { student: student1._id, status: 'accepted' },
        { student: student2._id, status: 'pending' }
      ]
    },
    {
      title: 'Backend Developer Intern',
      description: 'Build and maintain REST APIs using Node.js and Express. Work with MongoDB databases.',
      duration: '6 months',
      requiredSkills: ['Node.js', 'Express', 'MongoDB', 'REST API'],
      deadline: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000),
      company: company1._id,
      status: 'open',
      applicants: [{ student: student3._id, status: 'pending' }]
    },
    {
      title: 'Data Science Intern',
      description: 'Analyse datasets, build ML models, and create data visualisations for business insights.',
      duration: '4 months',
      requiredSkills: ['Python', 'Pandas', 'Machine Learning', 'SQL'],
      deadline: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000),
      company: company2._id,
      status: 'open',
      applicants: [{ student: student1._id, status: 'rejected' }]
    }
  ]);

  console.log('Job posts created');

  // ── Quiz ──────────────────────────────────────────────────────────────────────
  const quiz1 = await Quiz.create({
    title: 'JavaScript Fundamentals',
    domain: 'Web Development',
    createdBy: admin._id,
    questions: [
      {
        question: 'Which keyword declares a block-scoped variable in JavaScript?',
        options: ['var', 'let', 'int', 'dim'],
        correctAnswer: 1,
        topic: 'Variables'
      },
      {
        question: 'What does the "===" operator check?',
        options: ['Value only', 'Type only', 'Value and type', 'Neither'],
        correctAnswer: 2,
        topic: 'Operators'
      },
      {
        question: 'Which method adds an element to the end of an array?',
        options: ['push()', 'pop()', 'shift()', 'unshift()'],
        correctAnswer: 0,
        topic: 'Arrays'
      },
      {
        question: 'What is a closure in JavaScript?',
        options: [
          'A way to close the browser',
          'A function that retains access to its outer scope',
          'A built-in method for arrays',
          'A type of loop'
        ],
        correctAnswer: 1,
        topic: 'Functions'
      },
      {
        question: 'Which of the following is NOT a JavaScript data type?',
        options: ['String', 'Boolean', 'Float', 'Symbol'],
        correctAnswer: 2,
        topic: 'Data Types'
      }
    ]
  });

  const quiz2 = await Quiz.create({
    title: 'React Basics',
    domain: 'Frontend',
    createdBy: admin._id,
    questions: [
      {
        question: 'What hook is used for side-effects in React?',
        options: ['useState', 'useEffect', 'useContext', 'useReducer'],
        correctAnswer: 1,
        topic: 'Hooks'
      },
      {
        question: 'What does JSX stand for?',
        options: ['JavaScript XML', 'Java Syntax Extension', 'JSON XML', 'JavaScript Extra'],
        correctAnswer: 0,
        topic: 'JSX'
      },
      {
        question: 'How do you pass data from parent to child component?',
        options: ['State', 'Props', 'Context', 'Ref'],
        correctAnswer: 1,
        topic: 'Components'
      }
    ]
  });

  console.log('Quizzes created');

  // ── Quiz Attempts ─────────────────────────────────────────────────────────────
  await QuizAttempt.insertMany([
    {
      student: student1._id,
      quiz: quiz1._id,
      answers: [1, 2, 0, 1, 2],
      score: 4,
      weakAreas: ['Data Types'],
      completedAt: new Date()
    },
    {
      student: student2._id,
      quiz: quiz1._id,
      answers: [0, 2, 0, 0, 2],
      score: 2,
      weakAreas: ['Variables', 'Functions'],
      completedAt: new Date()
    },
    {
      student: student1._id,
      quiz: quiz2._id,
      answers: [1, 0, 1],
      score: 3,
      weakAreas: [],
      completedAt: new Date()
    }
  ]);

  console.log('Quiz attempts created');

  // ── Diary Entries ─────────────────────────────────────────────────────────────
  const today = new Date();
  await DiaryEntry.insertMany([
    {
      intern: student1._id,
      supervisor: supervisor1._id,
      date: new Date(today - 2 * 86400000),
      tasksCompleted: 'Implemented login page with React. Added form validation using Formik.',
      hoursWorked: 8,
      notes: 'Had a great session with the team lead reviewing my PR.',
      status: 'approved',
      supervisorComment: 'Good work Alice! Clean code and proper validation.'
    },
    {
      intern: student1._id,
      supervisor: supervisor1._id,
      date: new Date(today - 86400000),
      tasksCompleted: 'Built the dashboard component and integrated Chart.js for data visualisation.',
      hoursWorked: 7,
      notes: 'Need to look into responsive layout issues on mobile.',
      status: 'pending'
    },
    {
      intern: student2._id,
      supervisor: supervisor2._id,
      date: new Date(today - 86400000),
      tasksCompleted: 'Created REST API endpoints for user profile management using Express.',
      hoursWorked: 8,
      notes: 'Reviewed Node.js best practices documentation.',
      status: 'approved',
      supervisorComment: 'Well structured code. Remember to add input validation.'
    },
    {
      intern: student2._id,
      supervisor: supervisor2._id,
      date: today,
      tasksCompleted: 'Added JWT authentication middleware and wrote unit tests.',
      hoursWorked: 8,
      notes: 'Tests are passing. Will push PR tomorrow.',
      status: 'pending'
    }
  ]);

  console.log('Diary entries created');

  // ── Leaves ────────────────────────────────────────────────────────────────────
  await Leave.insertMany([
    {
      intern: student1._id,
      supervisor: supervisor1._id,
      startDate: new Date(today.getFullYear(), today.getMonth(), today.getDate() + 5),
      endDate: new Date(today.getFullYear(), today.getMonth(), today.getDate() + 7),
      reason: 'Family function – attending cousin\'s wedding.',
      status: 'approved'
    },
    {
      intern: student2._id,
      supervisor: supervisor2._id,
      startDate: new Date(today.getFullYear(), today.getMonth(), today.getDate() + 10),
      endDate: new Date(today.getFullYear(), today.getMonth(), today.getDate() + 11),
      reason: 'Medical appointment that cannot be rescheduled.',
      status: 'pending'
    }
  ]);

  console.log('Leaves created');

  // ── Weekly Progress ───────────────────────────────────────────────────────────
  await WeeklyProgress.insertMany([
    {
      intern: student1._id,
      supervisor: supervisor1._id,
      week: 'Week 1 (Jun 2 – Jun 6)',
      progressNotes: 'Alice completed onboarding, set up dev environment, and delivered the login UI on time.',
      attendancePercentage: 100
    },
    {
      intern: student1._id,
      supervisor: supervisor1._id,
      week: 'Week 2 (Jun 9 – Jun 13)',
      progressNotes: 'Integrated dashboard charts and fixed 3 UI bugs reported in code review.',
      attendancePercentage: 80
    },
    {
      intern: student2._id,
      supervisor: supervisor2._id,
      week: 'Week 1 (Jun 2 – Jun 6)',
      progressNotes: 'Bob set up the Express project, implemented CRUD for user profile, and wrote initial tests.',
      attendancePercentage: 100
    }
  ]);

  console.log('Weekly progress created');

  // ── Feedback ──────────────────────────────────────────────────────────────────
  await Feedback.insertMany([
    {
      student: student1._id,
      company: company1._id,
      rating: 5,
      workEnvironment: 'Excellent atmosphere! The team was welcoming and the workspace is modern and collaborative.',
      learningExperience: 'Learned React advanced patterns, code review best practices, and agile workflows.'
    },
    {
      student: student2._id,
      company: company1._id,
      rating: 4,
      workEnvironment: 'Good working environment with flexible hours and helpful senior developers.',
      learningExperience: 'Gained strong skills in Node.js, REST API design, and test-driven development.'
    },
    {
      student: student1._id,
      company: company2._id,
      rating: 3,
      workEnvironment: 'Average – the team could communicate project requirements more clearly.',
      learningExperience: 'Learned Python data analysis but lacked structured mentorship.'
    }
  ]);

  console.log('Feedback created');

  // ── Blogs ─────────────────────────────────────────────────────────────────────
  const blog1 = await Blog.create({
    title: 'My First Week as a Frontend Intern',
    content: `Starting an internship can be overwhelming, but my first week at TechCorp Solutions was surprisingly smooth.

Day 1 was all about onboarding – meeting the team, setting up my development environment, and getting access to the codebase. The senior developers were incredibly helpful, patiently explaining the project architecture.

By Day 3, I had my first task: fix a bug in the login form validation. It sounds simple, but navigating a large codebase for the first time taught me so much about reading other people's code.

**Key takeaways from Week 1:**
- Always ask questions – nobody expects you to know everything
- Read the existing code before writing new code
- Document your changes clearly in commit messages
- Daily standups keep you accountable and connected

I'm looking forward to Week 2 where I'll be working on the dashboard feature!`,
    category: 'Experience',
    author: student1._id,
    isApproved: true
  });

  const blog2 = await Blog.create({
    title: 'How to Ace Your Technical Interview',
    content: `After going through 6 internship interviews, here are my top tips to help you land that dream internship.

**1. Master the fundamentals**
Companies test fundamentals more than complex algorithms. Make sure you know:
- Time and space complexity
- Basic data structures (arrays, linked lists, trees, hash maps)
- Core language features of your preferred language

**2. Practice consistently**
Solve 2–3 LeetCode problems daily. Focus on easy and medium levels first, then graduate to hard.

**3. Communicate your thought process**
Interviewers care about HOW you think, not just the answer. Talk through your approach before you start coding.

**4. Ask clarifying questions**
Never assume. Ask about edge cases, input constraints, and expected output format.

**5. Prepare behavioural questions**
Use the STAR method: Situation, Task, Action, Result.

Good luck – you've got this!`,
    category: 'Tips & Tricks',
    author: student2._id,
    isApproved: true
  });

  const blog3 = await Blog.create({
    title: 'Understanding REST API Design Principles',
    content: `REST (Representational State Transfer) is the backbone of modern web APIs. Here's a concise guide to designing clean, maintainable REST APIs.

**Core Principles:**

1. **Statelessness** – Each request must contain all information needed to process it.
2. **Resource-based URLs** – Use nouns, not verbs: /users not /getUsers
3. **HTTP methods matter** – GET (read), POST (create), PUT/PATCH (update), DELETE (remove)
4. **Proper status codes** – 200 OK, 201 Created, 400 Bad Request, 401 Unauthorized, 404 Not Found, 500 Server Error

**Versioning your API:**
Always version your API from day one: /api/v1/users

**Error responses:**
Return consistent error objects: { "message": "...", "code": "..." }

Following these principles will make your APIs predictable, scalable, and a pleasure to consume.`,
    category: 'Technical',
    author: supervisor1._id,
    isApproved: true,
    likes: [student1._id, student2._id]
  });

  const blog4 = await Blog.create({
    title: 'Building a Portfolio That Stands Out',
    content: 'Draft: Tips on building an impressive GitHub portfolio to attract companies...',
    category: 'Career',
    author: student3._id,
    isApproved: false
  });

  console.log('Blogs created');

  // ── Comments ──────────────────────────────────────────────────────────────────
  await Comment.insertMany([
    { blog: blog1._id, author: supervisor1._id, content: 'Great writeup Alice! Your enthusiasm really shows. Keep it up!' },
    { blog: blog1._id, author: student2._id, content: 'This resonates with my experience too. Week 1 is always the hardest!' },
    { blog: blog2._id, author: student1._id, content: 'Super helpful tips Bob! The STAR method really helped me in my last interview.' },
    { blog: blog3._id, author: student1._id, content: 'This is exactly what I needed while building the backend project. Thanks!' },
    { blog: blog3._id, author: student2._id, content: 'Great article! Would love a follow-up on API authentication patterns.' }
  ]);

  console.log('Comments created');

  // ── CVs ───────────────────────────────────────────────────────────────────────
  await CV.insertMany([
    {
      student: student1._id,
      personalInfo: {
        name: 'Alice Johnson',
        email: 'alice@student.com',
        phone: '+94 77 123 4567',
        address: 'Colombo 05, Sri Lanka',
        github: 'github.com/alicejohnson',
        linkedin: 'linkedin.com/in/alicejohnson'
      },
      summary: 'Passionate frontend developer with hands-on experience in React and modern JavaScript. Currently interning at TechCorp Solutions, building scalable user interfaces.',
      education: [
        { institution: 'University of Colombo', degree: 'BSc Computer Science', year: '2022–2026' }
      ],
      skills: ['React', 'JavaScript', 'TypeScript', 'HTML5', 'CSS3', 'Tailwind CSS', 'Git', 'Figma'],
      projects: [
        { title: 'SkillNest Frontend', description: 'Internship management system UI built with React and Tailwind', technologies: 'React, Tailwind CSS, Axios' },
        { title: 'Personal Portfolio', description: 'Responsive portfolio website showcasing projects and skills', technologies: 'Next.js, Framer Motion, Vercel' }
      ],
      experience: [
        { company: 'TechCorp Solutions', role: 'Frontend Developer Intern', duration: 'Jun 2024 – Present', description: 'Building dashboard components, implementing authentication UI, and fixing bugs reported in code review.' }
      ],
      certifications: [
        { name: 'Meta Frontend Developer Certificate', issuer: 'Coursera / Meta', year: '2023' }
      ],
      languages: ['English', 'Sinhala'],
      selectedTemplate: 1
    },
    {
      student: student2._id,
      personalInfo: {
        name: 'Bob Smith',
        email: 'bob@student.com',
        phone: '+94 77 987 6543',
        address: 'Kandy, Sri Lanka',
        github: 'github.com/bobsmith',
        linkedin: 'linkedin.com/in/bobsmith'
      },
      summary: 'Backend developer intern with strong skills in Node.js and database design. Experienced in building RESTful APIs and writing automated tests.',
      education: [
        { institution: 'University of Peradeniya', degree: 'BSc Software Engineering', year: '2021–2025' }
      ],
      skills: ['Node.js', 'Express.js', 'MongoDB', 'PostgreSQL', 'REST APIs', 'Jest', 'Docker', 'Git'],
      projects: [
        { title: 'SkillNest API', description: 'Full backend REST API for internship management with JWT auth', technologies: 'Node.js, Express, MongoDB, JWT' },
        { title: 'Chat App', description: 'Real-time chat application using WebSockets', technologies: 'Node.js, Socket.io, Redis' }
      ],
      experience: [
        { company: 'TechCorp Solutions', role: 'Backend Developer Intern', duration: 'Jun 2024 – Present', description: 'Developed REST API endpoints, implemented JWT authentication, and wrote integration tests.' }
      ],
      certifications: [
        { name: 'IBM Full Stack Cloud Developer', issuer: 'Coursera / IBM', year: '2023' }
      ],
      languages: ['English', 'Tamil'],
      selectedTemplate: 2
    }
  ]);

  console.log('CVs created');

  console.log('\n✅ Seed complete! Sample credentials:');
  console.log('  Admin:       admin@skillnest.com   / admin123');
  console.log('  Company 1:   hr@techcorp.com        / company123');
  console.log('  Company 2:   hr@innosoft.com        / company123');
  console.log('  Student 1:   alice@student.com      / student123');
  console.log('  Student 2:   bob@student.com        / student123');
  console.log('  Student 3:   carol@student.com      / student123  (not approved)');
  console.log('  Supervisor 1: mark@supervisor.com   / super123');
  console.log('  Supervisor 2: sarah@supervisor.com  / super123');

  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
