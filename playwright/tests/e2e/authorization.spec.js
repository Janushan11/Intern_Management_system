const { test, expect } = require('../../fixtures/test');
const { getStorageStatePath } = require('../../utils/env');

test.describe('Authorization and route protection', () => {
    test('unauthenticated user is redirected away from a protected page', async ({ page, appAssertions }) => {
        await page.goto('/intern/dashboard');
        await appAssertions.expectRedirectedToLogin();
    });

    test.describe('intern authorization', () => {
        test.use({ storageState: getStorageStatePath('intern') });

        test('intern cannot access admin pages', async ({ page }) => {
            await page.goto('/admin/users');
            await expect(page).not.toHaveURL(/\/admin\/users/);
            await expect(page).toHaveURL(/\/intern\/dashboard|\/$/);
        });
    });

    test.describe('supervisor authorization', () => {
        test.use({ storageState: getStorageStatePath('supervisor') });

        test('supervisor cannot access HR-only pages', async ({ page }) => {
            await page.goto('/hr');
            await expect(page).toHaveURL(/\/supervisor/);
        });
    });

    test.describe('hr authorization', () => {
        test.use({ storageState: getStorageStatePath('hr') });

        test('HR cannot access admin-only pages', async ({ page }) => {
            await page.goto('/admin');
            await expect(page).toHaveURL(/\/hr/);
        });
    });

    test.describe('admin authorization', () => {
        test.use({ storageState: getStorageStatePath('admin') });

        test('admin can access admin routes', async ({ page, adminPage }) => {
            await adminPage.gotoDashboard();
            await page.goto('/admin/users');
            await expect(page).toHaveURL(/\/admin\/users/);
        });
    });
});
