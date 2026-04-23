const { test, expect } = require('../../fixtures/test');
const { getStorageStatePath } = require('../../utils/env');

test.use({ storageState: getStorageStatePath('intern') });

test.describe('Intern workflows', () => {
    test('browse internship list and open internship detail', async ({ internshipsPage, page }) => {
        await internshipsPage.gotoList();
        const listState = await internshipsPage.expectListLoaded();
        if (!listState.hasListings) {
            test.skip(true, 'No internship listings are available in the current environment.');
        }
        const detailResult = await internshipsPage.openFirstInternship();
        if (detailResult.skipped) {
            test.skip(true, detailResult.reason);
        }
        await expect(page.getByText(/company|deadline|apply now|awaiting approval/i).first()).toBeVisible();
    });

    test('apply to internship when applicable', async ({ internshipsPage }) => {
        await test.step('Open a public internship detail page', async () => {
            await internshipsPage.gotoList();
            const listState = await internshipsPage.expectListLoaded();
            if (!listState.hasListings) {
                test.skip(true, 'No internship listings are available in the current environment.');
            }
            let detailResult = await internshipsPage.openSeededApplyInternship();
            if (detailResult.skipped) {
                detailResult = await internshipsPage.openFirstInternship();
            }
            if (detailResult.skipped) {
                test.skip(true, detailResult.reason);
            }
        });

        const result = await test.step('Apply if the seeded account has not already applied', async () => internshipsPage.applyIfPossible());
        if (result.skipped) {
            test.skip(true, result.reason);
        }
    });

    test('application status page is visible through profile', async ({ page }) => {
        await page.goto('/profile');
        await expect(page.getByText(/application messages|no messages yet/i).first()).toBeVisible();
    });

    test('create a blog post', async ({ blogsPage }) => {
        await blogsPage.openCreate();
        const created = await blogsPage.createPost();
        expect(created.title).toContain('Playwright Blog');
    });

    test('edit own blog post when one is available', async ({ blogsPage }) => {
        await blogsPage.gotoList();
        await blogsPage.openMyPostsTab();

        const result = await blogsPage.editCurrentPost();
        if (result.skipped) {
            test.skip(true, result.reason);
        }
    });

    test('submit platform feedback', async ({ feedbackPage }) => {
        await feedbackPage.goto();
        const result = await feedbackPage.submitFeedback();
        if (result.skipped) {
            test.skip(true, result.reason);
        }
    });

    test('submit leave request', async ({ leavePage }) => {
        await leavePage.goto();
        await leavePage.submitLeaveRequest();
    });

    test('submit daily diary and verify one-diary-per-day indicator', async ({ internDiaryPage }) => {
        await internDiaryPage.goto();
        const result = await internDiaryPage.submitDiaryIfAvailable();
        if (result.skipped) {
            test.skip(true, result.reason);
        }
        await internDiaryPage.expectOneDiaryPerDayIndicator();
    });
});
