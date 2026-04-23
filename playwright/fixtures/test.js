const base = require('@playwright/test');
const { LoginPage } = require('../pages/login.page');
const { PublicPage } = require('../pages/public.page');
const { InternshipsPage } = require('../pages/internships.page');
const { BlogsPage } = require('../pages/blogs.page');
const { FeedbackPage } = require('../pages/feedback.page');
const { LeavePage } = require('../pages/leave.page');
const { InternDiaryPage } = require('../pages/internDiary.page');
const { SupervisorPage } = require('../pages/supervisor.page');
const { HrPage } = require('../pages/hr.page');
const { AdminPage } = require('../pages/admin.page');
const { CvBuilderPage } = require('../pages/cvBuilder.page');
const assertions = require('../utils/assertions');

// Shared page-object fixtures keep the spec files short and readable.
const test = base.test.extend({
    loginPage: async ({ page }, use) => {
        await use(new LoginPage(page));
    },
    publicPage: async ({ page }, use) => {
        await use(new PublicPage(page));
    },
    internshipsPage: async ({ page }, use) => {
        await use(new InternshipsPage(page));
    },
    blogsPage: async ({ page }, use) => {
        await use(new BlogsPage(page));
    },
    feedbackPage: async ({ page }, use) => {
        await use(new FeedbackPage(page));
    },
    leavePage: async ({ page }, use) => {
        await use(new LeavePage(page));
    },
    internDiaryPage: async ({ page }, use) => {
        await use(new InternDiaryPage(page));
    },
    supervisorPage: async ({ page }, use) => {
        await use(new SupervisorPage(page));
    },
    hrPage: async ({ page }, use) => {
        await use(new HrPage(page));
    },
    adminPage: async ({ page }, use) => {
        await use(new AdminPage(page));
    },
    cvBuilderPage: async ({ page }, use) => {
        await use(new CvBuilderPage(page));
    },
    appAssertions: async ({ page }, use) => {
        await use({
            expectRedirectedToLogin: () => assertions.expectRedirectedToLogin(page),
            expectHeadingVisible: (patterns) => assertions.expectHeadingVisible(page, patterns),
            expectToastOrMessageVisible: (patterns) => assertions.expectToastOrMessageVisible(page, patterns),
            expectCollectionNotEmpty: assertions.expectCollectionNotEmpty,
        });
    },
});

module.exports = {
    test,
    expect: base.expect,
};
