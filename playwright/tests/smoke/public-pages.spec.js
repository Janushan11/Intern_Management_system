const { test, expect } = require('../../fixtures/test');

test.describe('Public smoke pages', () => {
    test('home page loads', async ({ publicPage }) => {
        await publicPage.gotoHome();
        await publicPage.expectHomeLoaded();
    });

    test('about page loads', async ({ publicPage }) => {
        await publicPage.gotoAbout();
        await publicPage.expectAboutLoaded();
    });

    test('contact page loads', async ({ publicPage }) => {
        await publicPage.gotoContact();
        await publicPage.expectContactLoaded();
    });

    test('internships listing page loads', async ({ internshipsPage }) => {
        await internshipsPage.gotoList();
        await internshipsPage.expectListLoaded();
    });

    test('blogs page loads', async ({ publicPage }) => {
        await publicPage.gotoBlogs();
        await publicPage.expectBlogsLoaded();
    });

    test('feedback page loads if the route is available', async ({ publicPage, page }) => {
        await publicPage.gotoFeedback();

        if (/503/.test(await page.textContent('body').catch(() => ''))) {
            test.skip(true, 'Feedback appears disabled or blocked in this environment.');
        }

        await publicPage.expectFeedbackLoaded();
        await expect(page.getByText(/public feedback|share your feedback/i).first()).toBeVisible();
    });
});
