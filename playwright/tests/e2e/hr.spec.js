const { test, expect } = require('../../fixtures/test');
const { getStorageStatePath } = require('../../utils/env');

test.use({ storageState: getStorageStatePath('hr') });

test.describe('HR workflows', () => {
    test('create internship/job post', async ({ hrPage }) => {
        const title = await hrPage.createPost();
        expect(title).toContain('PW Internship');
    });

    test('edit internship/job post when one is available', async ({ hrPage }) => {
        await hrPage.gotoDashboard();
        await hrPage.openPostsTab();
        const result = await hrPage.editFirstPost();
        if (result.skipped) {
            test.skip(true, result.reason);
        }
    });

    test('delete internship/job post when one is available', async ({ hrPage }) => {
        await hrPage.gotoDashboard();
        await hrPage.openPostsTab();
        const result = await hrPage.deleteFirstPost();
        if (result.skipped) {
            test.skip(true, result.reason);
        }
    });

    test('view applicants page if seed data exists', async ({ hrPage, page }) => {
        await hrPage.gotoDashboard();
        await hrPage.openApplicationsTab();
        await expect(page.getByText(/create an internship post first|accept|reject|send offer/i).first()).toBeVisible();
    });

    test('update applicant status if possible', async ({ hrPage }) => {
        await hrPage.gotoDashboard();
        const result = await hrPage.respondToFirstApplicant();
        if (result.skipped) {
            test.skip(true, result.reason);
        }
    });
});
