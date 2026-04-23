const path = require('path');
const fs = require('fs');
const serverRoot = path.resolve(__dirname, '../../server');
const bcrypt = require(path.join(serverRoot, 'node_modules/bcryptjs'));
const dotenv = require(path.join(serverRoot, 'node_modules/dotenv'));
const mongoose = require(path.join(serverRoot, 'node_modules/mongoose'));

for (const envPath of [path.join(serverRoot, '.env'), path.resolve(serverRoot, '../.env')]) {
    if (fs.existsSync(envPath)) {
        dotenv.config({ path: envPath });
        break;
    }
}

const connectDB = require(path.join(serverRoot, 'config/db'));
const User = require(path.join(serverRoot, 'models/User'));
const Internship = require(path.join(serverRoot, 'models/Internship'));
const InternshipApplication = require(path.join(serverRoot, 'models/InternshipApplication'));
const Blog = require(path.join(serverRoot, 'models/Blog'));
const Connection = require(path.join(serverRoot, 'models/Connection'));
const DiarySubmission = require(path.join(serverRoot, 'models/DiarySubmission'));
const LeaveRequest = require(path.join(serverRoot, 'models/LeaveRequest'));
const FeatureFlag = require(path.join(serverRoot, 'models/FeatureFlag'));

const PASSWORD = '123456';
const E2E_PREFIX = '[PW-E2E]';
const COMPANY = 'Playwright Labs';

async function ensureUser({ email, role, name, ...fields }) {
    const normalizedEmail = String(email).toLowerCase().trim();
    const passwordHash = await bcrypt.hash(PASSWORD, 10);

    let user = await User.findOne({ email: normalizedEmail });
    if (!user) {
        user = await User.create({
            name,
            email: normalizedEmail,
            role,
            password: passwordHash,
            ...fields,
        });
        return user;
    }

    user.name = name;
    user.role = role;
    user.isActive = true;

    if (!user.password) {
        user.password = passwordHash;
    }

    Object.assign(user, fields);
    await user.save();
    return user;
}

async function enableCoreFeatureFlags() {
    const keys = ['blog_system', 'internship_posting', 'complaints_module', 'reports_module', 'notifications_module'];
    await FeatureFlag.updateMany({ key: { $in: keys } }, { $set: { enabled: true } });
}

async function cleanupOldSeedData(seedUsers) {
    const userIds = seedUsers.map((user) => user._id);
    const seededInternships = await Internship.find({ title: new RegExp(`^\\${E2E_PREFIX}`) }).select('_id');
    const seededInternshipIds = seededInternships.map((item) => item._id);

    await InternshipApplication.deleteMany({
        $or: [
            { internshipId: { $in: seededInternshipIds } },
            { userId: { $in: userIds } },
            { internId: { $in: userIds } },
            { internshipTitle: new RegExp(`^\\${E2E_PREFIX}`) },
        ],
    });

    await Internship.deleteMany({ title: new RegExp(`^\\${E2E_PREFIX}`) });
    await Blog.deleteMany({ title: new RegExp(`^\\${E2E_PREFIX}`) });
    await Connection.deleteMany({
        $or: [
            { internId: { $in: userIds } },
            { supervisorId: { $in: userIds } },
            { message: new RegExp(`^\\${E2E_PREFIX}`) },
        ],
    });
    await DiarySubmission.deleteMany({
        $or: [
            { internId: { $in: userIds } },
            { supervisorId: { $in: userIds } },
            { description: new RegExp(`^\\${E2E_PREFIX}`) },
        ],
    });
    await LeaveRequest.deleteMany({
        $or: [
            { internId: { $in: userIds } },
            { supervisorId: { $in: userIds } },
            { reason: new RegExp(`^\\${E2E_PREFIX}`) },
        ],
    });
}

async function createInternship(data, createdAtOffsetMs = 0) {
    const internship = await Internship.create(data);

    if (createdAtOffsetMs !== 0) {
        const date = new Date(Date.now() + createdAtOffsetMs);
        await Internship.updateOne({ _id: internship._id }, { $set: { createdAt: date, updatedAt: date } });
        internship.createdAt = date;
        internship.updatedAt = date;
    }

    return internship;
}

async function seed() {
    await connectDB();

    const admin = await ensureUser({
        email: 'admin@gmail.com',
        role: 'admin',
        name: 'Admin User',
        isFirstLogin: false,
    });

    const supervisor = await ensureUser({
        email: 'supervisor@gmail.com',
        role: 'supervisor',
        name: 'Supervisor User',
        organization: COMPANY,
        companyId: COMPANY,
        department: 'Engineering',
        jobTitle: 'Senior Supervisor',
        isVisibleToEmployees: true,
        isFirstLogin: false,
    });

    const hr = await ensureUser({
        email: 'hr@gmail.com',
        role: 'hr',
        name: 'HR User',
        organization: COMPANY,
        companyId: COMPANY,
        hrDepartment: 'Talent',
        companyAddress: 'Colombo',
        isFirstLogin: false,
    });

    const intern = await ensureUser({
        email: 'intern@gmail.com',
        role: 'intern',
        name: 'Intern User',
        university: 'Playwright University',
        phone: '0771234567',
        cvPath: '/uploads/playwright-cv.pdf',
        cvFileName: 'playwright-cv.pdf',
        hiredCompanyId: COMPANY,
        connectionStatus: 'accepted',
        supervisorId: supervisor._id,
        supervisorEmail: supervisor.email,
        isFirstLogin: false,
    });

    const helperIntern = await ensureUser({
        email: 'e2e-linked-intern@gmail.com',
        role: 'intern',
        name: 'E2E Linked Intern',
        university: 'Playwright University',
        phone: '0770000001',
        hiredCompanyId: COMPANY,
        connectionStatus: 'accepted',
        supervisorId: supervisor._id,
        supervisorEmail: supervisor.email,
        cvPath: '/uploads/e2e-linked-cv.pdf',
        cvFileName: 'e2e-linked-cv.pdf',
        isFirstLogin: false,
    });

    const pendingIntern = await ensureUser({
        email: 'e2e-pending-intern@gmail.com',
        role: 'intern',
        name: 'E2E Pending Intern',
        university: 'Playwright University',
        phone: '0770000002',
        hiredCompanyId: COMPANY,
        connectionStatus: 'pending',
        supervisorId: supervisor._id,
        supervisorEmail: supervisor.email,
        isFirstLogin: false,
    });

    await enableCoreFeatureFlags();
    await cleanupOldSeedData([admin, supervisor, hr, intern, helperIntern, pendingIntern]);

    const applyInternship = await createInternship({
        createdBy: hr._id,
        hrId: hr._id,
        createdByRole: 'hr',
        title: `${E2E_PREFIX} Apply Internship`,
        jobTitle: `${E2E_PREFIX} Apply Internship`,
        companyName: COMPANY,
        type: 'Full-Time',
        internshipType: 'Full-Time',
        category: 'Software Engineering',
        stipend: '50000 LKR',
        location: 'Colombo',
        duration: '6 months',
        deadline: new Date('2030-12-31'),
        applicationDeadline: new Date('2030-12-31'),
        description: `${E2E_PREFIX} Approved internship for intern browse/apply coverage.`,
        requirements: ['JavaScript', 'Testing'],
        responsibilities: ['Build tests', 'Document outcomes'],
        skills: ['Playwright', 'QA'],
        companyOverview: `${COMPANY} internship workspace`,
        status: 'approved',
    }, 10_000);

    const applicantInternship = await createInternship({
        createdBy: hr._id,
        hrId: hr._id,
        createdByRole: 'hr',
        title: `${E2E_PREFIX} Applicant Internship`,
        jobTitle: `${E2E_PREFIX} Applicant Internship`,
        companyName: COMPANY,
        type: 'Hybrid',
        internshipType: 'Hybrid',
        category: 'Quality Engineering',
        stipend: '45000 LKR',
        location: 'Remote',
        duration: '3 months',
        deadline: new Date('2030-11-30'),
        applicationDeadline: new Date('2030-11-30'),
        description: `${E2E_PREFIX} Approved internship with a seeded applicant for HR responses.`,
        requirements: ['Automation', 'Communication'],
        responsibilities: ['Review apps', 'Respond to candidates'],
        skills: ['Playwright', 'Automation'],
        companyOverview: `${COMPANY} applicant funnel`,
        status: 'approved',
    }, -50_000);

    await createInternship({
        createdBy: hr._id,
        hrId: hr._id,
        createdByRole: 'hr',
        title: `${E2E_PREFIX} Pending Moderation Internship`,
        jobTitle: `${E2E_PREFIX} Pending Moderation Internship`,
        companyName: COMPANY,
        type: 'Full-Time',
        internshipType: 'Full-Time',
        category: 'DevOps',
        stipend: '55000 LKR',
        location: 'Colombo',
        duration: '4 months',
        deadline: new Date('2030-10-31'),
        applicationDeadline: new Date('2030-10-31'),
        description: `${E2E_PREFIX} Pending internship for admin moderation coverage.`,
        requirements: ['CI/CD'],
        responsibilities: ['Monitor builds'],
        skills: ['GitHub Actions'],
        companyOverview: `${COMPANY} moderation queue`,
        status: 'pending',
    }, -90_000);

    await InternshipApplication.create({
        internshipId: applicantInternship._id,
        hrId: hr._id,
        userId: helperIntern._id,
        internId: helperIntern._id,
        internName: helperIntern.name,
        internEmail: helperIntern.email,
        companyName: applicantInternship.companyName,
        jobTitle: applicantInternship.title,
        internPhone: helperIntern.phone,
        internshipTitle: applicantInternship.title,
        cvUrl: helperIntern.cvPath,
        coverLetter: `${E2E_PREFIX} Seeded applicant ready for HR review.`,
        status: 'pending',
        appliedAt: new Date(),
    });

    await Blog.create({
        title: `${E2E_PREFIX} Editable Intern Blog`,
        content: `${E2E_PREFIX} Blog authored by the main intern so the edit flow always has content.`,
        author: intern._id,
        status: 'approved',
    });

    await Blog.create({
        title: `${E2E_PREFIX} Pending Admin Blog`,
        content: `${E2E_PREFIX} Pending moderation blog for admin coverage.`,
        author: helperIntern._id,
        status: 'pending',
    });

    await Connection.create({
        internId: intern._id,
        supervisorEmail: supervisor.email,
        supervisorId: supervisor._id,
        hiredCompanyId: COMPANY,
        supervisorCompanyId: COMPANY,
        idNumber: 'INT-001',
        department: 'Engineering',
        message: `${E2E_PREFIX} Accepted connection for the main intern.`,
        status: 'accepted',
        requestedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
        respondedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    });

    await Connection.create({
        internId: helperIntern._id,
        supervisorEmail: supervisor.email,
        supervisorId: supervisor._id,
        hiredCompanyId: COMPANY,
        supervisorCompanyId: COMPANY,
        idNumber: 'INT-002',
        department: 'Quality',
        message: `${E2E_PREFIX} Accepted connection for supervisor review data.`,
        status: 'accepted',
        requestedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
        respondedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    });

    await Connection.create({
        internId: pendingIntern._id,
        supervisorEmail: supervisor.email,
        supervisorId: supervisor._id,
        hiredCompanyId: COMPANY,
        supervisorCompanyId: COMPANY,
        idNumber: 'INT-003',
        department: 'Engineering',
        message: `${E2E_PREFIX} Pending connection request for supervisor queue coverage.`,
        status: 'pending',
        requestedAt: new Date(Date.now() - 24 * 60 * 60 * 1000),
    });

    const diaryDate = new Date();
    diaryDate.setDate(diaryDate.getDate() - 1);
    diaryDate.setHours(12, 0, 0, 0);

    await DiarySubmission.create({
        internId: helperIntern._id,
        supervisorId: supervisor._id,
        category: 'development',
        description: `${E2E_PREFIX} Pending diary entry for supervisor approval coverage.`,
        hoursWorked: 8,
        submittedDate: diaryDate,
        status: 'pending',
        files: [],
    });

    const leaveStart = new Date();
    leaveStart.setDate(leaveStart.getDate() + 1);
    leaveStart.setHours(0, 0, 0, 0);

    await LeaveRequest.create({
        internId: helperIntern._id,
        supervisorEmail: supervisor.email,
        supervisorId: supervisor._id,
        startDate: leaveStart,
        endDate: leaveStart,
        reason: `${E2E_PREFIX} Pending leave request for supervisor approval coverage.`,
        status: 'pending',
    });

    await Internship.updateOne(
        { _id: applyInternship._id },
        { $set: { applicationCount: 0 } },
    );

    await Internship.updateOne(
        { _id: applicantInternship._id },
        { $set: { applicationCount: 1 } },
    );

    console.log('Playwright E2E seed completed successfully.');
}

seed()
    .catch((error) => {
        console.error('Playwright E2E seed failed:', error);
        process.exitCode = 1;
    })
    .finally(async () => {
        await mongoose.connection.close();
    });
