const { test, expect } = require('../../fixtures/test');
const { getStorageStatePath } = require('../../utils/env');

test.use({ storageState: getStorageStatePath('admin') });

test.describe('Admin workflows', () => {
    test('view admin dashboard', async ({ adminPage, page }) => {
        await adminPage.gotoDashboard();
        await expect(page).toHaveURL(/\/admin/);
    });

    test('moderate internship post if seed data exists', async ({ adminPage }) => {
        const result = await adminPage.moderateFirstInternship();
        if (result.skipped) {
            test.skip(true, result.reason);
        }
    });

    test('moderate blog post if seed data exists', async ({ adminPage }) => {
        const result = await adminPage.moderateFirstBlog();
        if (result.skipped) {
            test.skip(true, result.reason);
        }
    });

    test('feature flags page opens', async ({ adminPage }) => {
        await adminPage.gotoFeatureFlags();
    });

    test('user management page opens', async ({ adminPage }) => {
        await adminPage.gotoUsers();
    });

    test('logs page opens', async ({ adminPage }) => {
        await adminPage.gotoLogs();
    });

    test('feature flag behavior hides or blocks a related module when toggled', async ({ adminPage, page }) => {
        // We toggle the blog feature, verify the route behavior, then restore the original state.
        const flagResult = await adminPage.toggleFlagByKey('blog_system');
        if (flagResult.skipped) {
            test.skip(true, flagResult.reason);
        }

        await page.goto('/admin/blogs');
        if (flagResult.previousEnabled) {
            await expect(page.getByText(/feature disabled|currently disabled|go back/i).first()).toBeVisible();
        } else {
            await expect(page.getByText(/blog list|review and manage blog posts|intern blog/i).first()).toBeVisible();
        }

        await adminPage.toggleFlagByKey('blog_system');
    });
});
