const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const path = require('path');
const authRoutes = require('./routes/authRoutes');
const adminRoutes = require('./routes/adminRoutes');
const hrRoutes = require('./routes/hrRoutes');
const supervisorRoutes = require('./routes/supervisorRoutes');
const internshipRoutes = require('./routes/internshipRoutes');
const applicationRoutes = require('./routes/applicationRoutes');
const feedbackRoutes = require('./routes/feedbackRoutes');
const blogRoutes = require('./routes/blogRoutes');
const profileRoutes = require('./routes/profileRoutes');
const assessmentRoutes = require('./routes/assessmentRoutes');
const connectDB = require('./config/db');
const User = require('./models/User');
const Internship = require('./models/Internship');
const Feedback = require('./models/Feedback');
const Blog = require('./models/Blog');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

if (!process.env.MONGODB_URI) {
    throw new Error('Missing MONGODB_URI in server environment');
}

if (!process.env.JWT_SECRET) {
    throw new Error('Missing JWT_SECRET in server environment');
}

app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/hr', hrRoutes);
app.use('/api/supervisor', supervisorRoutes);
app.use('/api/internships', internshipRoutes);
app.use('/api/applications', applicationRoutes);
app.use('/api/feedback', feedbackRoutes);
app.use('/api/blogs', blogRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/assessments', assessmentRoutes);

app.get('/', (req, res) => {
    res.send('Server is running');
});

app.get('/api/health', (req, res) => {
    res.status(200).json({ status: 'ok', version: 'blog-approval-debug-v1' });
});

const ensureDefaultUsers = async () => {
    const defaultUsers = [
        {
            name: process.env.ADMIN_NAME || 'Admin User',
            email: (process.env.ADMIN_EMAIL || 'admin@gmail.com').toLowerCase(),
            password: process.env.ADMIN_PASSWORD || '123456',
            role: 'admin',
        },
        {
            name: 'HR User',
            email: 'hr@gmail.com',
            password: '123456',
            role: 'hr',
            organization: 'Skill Nest Hiring Team',
            jobTitle: 'Talent Acquisition Lead',
            hrDepartment: 'People Operations',
            employeeId: 'HR-2044',
            companyAddress: 'No. 12, Galle Road, Colombo',
            industryType: 'Information Technology',
        },
        {
            name: 'Supervisor User',
            email: 'supervisor@gmail.com',
            password: '123456',
            role: 'supervisor',
            organization: 'Skill Nest Delivery Team',
            jobTitle: 'Internship Supervisor',
            department: 'Engineering',
            employeeId: 'SUP-1001',
            areaOfSupervision: 'Software Engineering Interns',
            workLocation: 'Colombo HQ',
        },
        {
            name: 'Intern User',
            email: 'intern@gmail.com',
            password: '123456',
            role: 'intern',
            university: 'Skill Nest University',
            degreeField: 'BSc in Software Engineering',
            academicYear: '3rd Year',
            skills: ['React', 'Node.js', 'MongoDB'],
            cvFileName: 'intern-cv.pdf',
        },
    ];

    for (const defaultUser of defaultUsers) {
        const existingUser = await User.findOne({ email: defaultUser.email.toLowerCase() });

        if (existingUser) {
            continue;
        }

        const hashedPassword = await bcrypt.hash(defaultUser.password, 10);

        await User.create({
            name: defaultUser.name,
            email: defaultUser.email.toLowerCase(),
            password: hashedPassword,
            role: defaultUser.role,
            organization: defaultUser.organization || '',
            jobTitle: defaultUser.jobTitle || '',
            university: defaultUser.university || '',
            degreeField: defaultUser.degreeField || '',
            academicYear: defaultUser.academicYear || '',
            skills: defaultUser.skills || [],
            cvFileName: defaultUser.cvFileName || '',
            department: defaultUser.department || '',
            employeeId: defaultUser.employeeId || '',
            areaOfSupervision: defaultUser.areaOfSupervision || '',
            workLocation: defaultUser.workLocation || '',
            hrDepartment: defaultUser.hrDepartment || '',
            companyAddress: defaultUser.companyAddress || '',
            industryType: defaultUser.industryType || '',
        });
    }
};

const ensureDefaultInternships = async () => {
    const defaultInternships = [
        {
            title: 'Cloud Architect Intern',
            companyName: 'Google Cloud',
            stipend: '$1,200 / month',
            location: 'Remote',
            type: 'Full-time',
            category: 'Cloud Engineering',
            description:
                'Work on scalable cloud infrastructure, automation, and reliability improvements for global platform workloads. You will collaborate with platform teams to support cloud-native deployments, observability, and resilient architecture patterns.',
            requirements: ['Understanding of cloud fundamentals', 'Basic knowledge of Linux and networking', 'Familiarity with scripting or automation'],
            responsibilities: ['Assist with cloud environment setup tasks', 'Support infrastructure monitoring and troubleshooting', 'Document architecture and deployment workflows'],
            deadline: new Date('2026-06-15'),
            duration: '6 Months',
            status: 'published',
            image: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&q=80',
            companyOverview: 'Google Cloud builds infrastructure and platform products used by enterprises and startups around the world.',
            skills: ['Cloud', 'Linux', 'Networking'],
        },
        {
            title: 'Frontend Developer Intern',
            companyName: 'Microsoft',
            stipend: '$1,000 / month',
            location: 'Redmond, WA',
            type: 'Hybrid',
            category: 'Software Engineering',
            description:
                'Build polished user interfaces, improve component quality, and collaborate with product teams on modern web experiences. The role focuses on accessible design systems and production-ready frontend delivery.',
            requirements: ['HTML, CSS, and JavaScript fundamentals', 'Exposure to React or a similar framework', 'Interest in UI quality and usability'],
            responsibilities: ['Implement responsive UI features', 'Fix frontend bugs and polish interactions', 'Work with designers and engineers on component improvements'],
            deadline: new Date('2026-05-30'),
            duration: '4 Months',
            status: 'published',
            image: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1200&q=80',
            companyOverview: 'Microsoft creates software, cloud, and productivity products with teams distributed across global engineering hubs.',
            skills: ['React', 'UI Engineering', 'Accessibility'],
        },
        {
            title: 'UI/UX Design Intern',
            companyName: 'Meta',
            stipend: '$950 / month',
            location: 'Menlo Park, CA',
            type: 'On-site',
            category: 'Design',
            description:
                'Support interaction design, visual systems, and user research across product concepts and feature explorations. You will contribute to wireframes, prototypes, and iterative user-centered improvements.',
            requirements: ['Portfolio showing product thinking', 'Basic Figma or design tool proficiency', 'Interest in user-centered design'],
            responsibilities: ['Create wireframes and low-fidelity prototypes', 'Support design reviews and research synthesis', 'Help maintain visual consistency across screens'],
            deadline: new Date('2026-05-22'),
            duration: '3 Months',
            status: 'published',
            image: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1200&q=80',
            companyOverview: 'Meta designs social and communication products that serve billions of users globally.',
            skills: ['Figma', 'UX Research', 'Interaction Design'],
        },
        {
            title: 'Data Science Intern',
            companyName: 'IBM',
            stipend: '$1,150 / month',
            location: 'Colombo',
            type: 'Hybrid',
            category: 'Data Science',
            description:
                'Analyze datasets, create dashboards, and prototype machine learning workflows with mentorship from senior analysts. This role blends reporting, experimentation, and storytelling with data.',
            requirements: ['Comfort with spreadsheets or SQL', 'Basic Python knowledge', 'Interest in analytics and modeling'],
            responsibilities: ['Prepare and clean datasets', 'Build dashboards and visual reports', 'Support experiments and model evaluation'],
            deadline: new Date('2026-06-05'),
            duration: '6 Months',
            status: 'published',
            image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=80',
            companyOverview: 'IBM supports enterprise clients with technology, consulting, and data-driven transformation services.',
            skills: ['Python', 'SQL', 'Analytics'],
        },
        {
            title: 'Business Analyst Intern',
            companyName: 'Deloitte',
            stipend: '$900 / month',
            location: 'Colombo',
            type: 'Hybrid',
            category: 'Business',
            description:
                'Assist with process mapping, reporting, and stakeholder coordination across business improvement initiatives. You will help translate business needs into structured, trackable actions.',
            requirements: ['Strong communication skills', 'Analytical thinking', 'Basic documentation experience'],
            responsibilities: ['Document business processes', 'Support requirement gathering sessions', 'Prepare reports and meeting summaries'],
            deadline: new Date('2026-05-18'),
            duration: '4 Months',
            status: 'published',
            image: 'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=1200&q=80',
            companyOverview: 'Deloitte works with clients across consulting, strategy, audit, and transformation programs.',
            skills: ['Business Analysis', 'Documentation', 'Communication'],
        },
        {
            title: 'Hotel Operations Intern',
            companyName: 'Shangri-La',
            stipend: '$780 / month',
            location: 'Colombo',
            type: 'On-site',
            category: 'Hotel Management',
            description:
                'Support front office operations, guest coordination, and service quality improvements in a luxury hospitality setting. Ideal for students interested in hotel administration and guest experience.',
            requirements: ['Interest in hospitality operations', 'Strong interpersonal skills', 'Professional communication'],
            responsibilities: ['Assist with guest service workflows', 'Support front office coordination', 'Help maintain service standards and reports'],
            deadline: new Date('2026-06-10'),
            duration: '5 Months',
            status: 'published',
            image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80',
            companyOverview: 'Shangri-La operates premium hospitality experiences focused on service quality and guest satisfaction.',
            skills: ['Hospitality', 'Guest Relations', 'Operations'],
        },
        {
            title: 'Marketing Strategy Intern',
            companyName: 'Unilever',
            stipend: '$850 / month',
            location: 'Remote',
            type: 'Part-time',
            category: 'Marketing',
            description:
                'Help shape campaign planning, audience research, and performance reporting for digital brand initiatives. The role combines brand thinking with measurable execution support.',
            requirements: ['Interest in marketing strategy', 'Good written communication', 'Comfort with basic reporting tools'],
            responsibilities: ['Support campaign planning', 'Summarize audience and competitor insights', 'Track key marketing metrics'],
            deadline: new Date('2026-05-28'),
            duration: '3 Months',
            status: 'published',
            image: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&q=80',
            companyOverview: 'Unilever manages global consumer brands and invests heavily in modern brand and digital strategy.',
            skills: ['Marketing', 'Research', 'Reporting'],
        },
        {
            title: 'Finance Intern',
            companyName: 'KPMG',
            stipend: '$920 / month',
            location: 'Kandy',
            type: 'Full-time',
            category: 'Finance',
            description:
                'Work with budgeting, reconciliations, and financial reporting processes while learning audit-ready workflows and finance operations in a professional services environment.',
            requirements: ['Accounting or finance background', 'Attention to detail', 'Basic Excel skills'],
            responsibilities: ['Assist with reconciliations', 'Prepare supporting schedules', 'Support finance reporting workflows'],
            deadline: new Date('2026-06-08'),
            duration: '6 Months',
            status: 'published',
            image: 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=1200&q=80',
            companyOverview: 'KPMG provides audit, tax, and advisory services across a broad client portfolio.',
            skills: ['Finance', 'Excel', 'Reporting'],
        },
        {
            title: 'Human Resources Intern',
            companyName: 'Dialog Axiata',
            stipend: '$700 / month',
            location: 'Colombo',
            type: 'Hybrid',
            category: 'Human Resources',
            description:
                'Contribute to talent operations, employee engagement, and onboarding coordination for expanding teams. This internship suits students interested in people operations and recruitment.',
            requirements: ['Interest in HR practices', 'Strong organization skills', 'Clear written communication'],
            responsibilities: ['Support onboarding tasks', 'Maintain HR records and updates', 'Assist with employee engagement activities'],
            deadline: new Date('2026-05-26'),
            duration: '4 Months',
            status: 'published',
            image: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1200&q=80',
            companyOverview: 'Dialog Axiata operates telecommunications and digital services across Sri Lanka.',
            skills: ['HR', 'Coordination', 'Communication'],
        },
        {
            title: 'Cyber Security Intern',
            companyName: 'Cisco',
            stipend: '$1,050 / month',
            location: 'Remote',
            type: 'Full-time',
            category: 'Cyber Security',
            description:
                'Monitor security alerts, support vulnerability reviews, and assist with hardening tasks for enterprise systems. You will work with operational security teams on practical defense workflows.',
            requirements: ['Basic security concepts', 'Interest in networked systems', 'Problem-solving mindset'],
            responsibilities: ['Review security findings', 'Support incident triage documentation', 'Assist with hardening and remediation tracking'],
            deadline: new Date('2026-06-12'),
            duration: '6 Months',
            status: 'published',
            image: 'https://images.unsplash.com/photo-1510511459019-5dda7724fd87?auto=format&fit=crop&w=1200&q=80',
            companyOverview: 'Cisco develops networking and security technologies for enterprises worldwide.',
            skills: ['Security', 'Networking', 'Risk Awareness'],
        },
        {
            title: 'Restaurant Service Intern',
            companyName: 'Cinnamon Hotels',
            stipend: '$650 / month',
            location: 'Galle',
            type: 'On-site',
            category: 'Hospitality',
            description:
                'Gain practical hospitality experience through guest service, dining operations, and event support shifts. A strong choice for students interested in hotel and restaurant service careers.',
            requirements: ['Customer-focused attitude', 'Professional presentation', 'Willingness to work in service environments'],
            responsibilities: ['Support restaurant floor operations', 'Assist guests during service hours', 'Help with event and dining coordination'],
            deadline: new Date('2026-05-24'),
            duration: '3 Months',
            status: 'published',
            image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80',
            companyOverview: 'Cinnamon Hotels offers hospitality services focused on quality stays, dining, and events.',
            skills: ['Hospitality', 'Customer Service', 'Teamwork'],
        },
        {
            title: 'Project Management Intern',
            companyName: 'IFS',
            stipend: '$980 / month',
            location: 'Colombo',
            type: 'Hybrid',
            category: 'Project Management',
            description:
                'Support sprint coordination, documentation, and timeline tracking across cross-functional delivery teams. The role is ideal for interns who enjoy organization, communication, and structured execution.',
            requirements: ['Strong coordination skills', 'Comfort with documentation', 'Interest in project delivery'],
            responsibilities: ['Track deliverables and timelines', 'Prepare meeting notes and action logs', 'Support project coordination across teams'],
            deadline: new Date('2026-06-03'),
            duration: '5 Months',
            status: 'published',
            image: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=1200&q=80',
            companyOverview: 'IFS delivers enterprise software and solutions for global operational industries.',
            skills: ['Coordination', 'Planning', 'Documentation'],
        },
    ];

    for (const defaultInternship of defaultInternships) {
        const existingInternship = await Internship.findOne({
            title: defaultInternship.title,
            companyName: defaultInternship.companyName,
        });

        if (existingInternship) {
            continue;
        }

        await Internship.create(defaultInternship);
    }
};

const ensureDefaultCommunityContent = async () => {
    const internUser = await User.findOne({ email: 'intern@gmail.com' });
    const supervisorUser = await User.findOne({ email: 'supervisor@gmail.com' });
    const hrUser = await User.findOne({ email: 'hr@gmail.com' });

    if (internUser) {
        const feedbackEntries = [
            {
                userId: internUser._id,
                userName: 'Nethmi Perera',
                role: 'intern',
                rating: 5,
                content: 'Skill Nest made internship discovery and preparation much easier for me.',
                workEnvironment: 'The platform feels organized and easy to navigate.',
                learningJourney: 'I could track my progress and improve my profile more confidently.',
            },
            {
                userId: internUser._id,
                userName: 'Ayesha Jayasinghe',
                role: 'intern',
                rating: 4,
                content: 'The combination of CV tools, blogs, and internship browsing creates a smoother student journey.',
                workEnvironment: 'The workflow feels cleaner than juggling separate tools.',
                learningJourney: 'It helped me think more clearly about preparation before applying.',
            },
        ];

        for (const entry of feedbackEntries) {
            const existing = await Feedback.findOne({ userName: entry.userName, content: entry.content });
            if (!existing) {
                await Feedback.create(entry);
            }
        }
    }

    const blogSeeds = [
        internUser && {
            title: 'What I learned from preparing my first internship application',
            content:
                'Preparing for an internship was not only about applying quickly. I had to improve my CV, review job requirements carefully, and understand how to present my learning journey more clearly. Skill Nest helped me organize these steps in one place so I could focus on improving instead of feeling lost.',
            author: internUser._id,
            status: 'approved',
        },
        supervisorUser && {
            title: 'Why structured guidance matters during internships',
            content:
                'Students grow faster when expectations, feedback, and communication channels are clear. A good internship experience depends on regular support, practical goals, and a system that keeps everyone aligned throughout the journey.',
            author: supervisorUser._id,
            status: 'approved',
        },
        hrUser && {
            title: 'How companies can create better internship opportunities',
            content:
                'A strong internship posting should explain the role clearly, highlight learning outcomes, and set realistic expectations. Companies benefit when internship workflows are organized and students understand the path from application to progress tracking.',
            author: hrUser._id,
            status: 'approved',
        },
    ].filter(Boolean);

    for (const blogSeed of blogSeeds) {
        const existingBlog = await Blog.findOne({ title: blogSeed.title });
        if (!existingBlog) {
            await Blog.create(blogSeed);
        }
    }
};

connectDB()
    .then(async () => {
        await ensureDefaultUsers();
        await ensureDefaultInternships();
        await ensureDefaultCommunityContent();
        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    })
    .catch((error) => {
        console.error('MongoDB connection error:', error);
        process.exit(1);
    });
