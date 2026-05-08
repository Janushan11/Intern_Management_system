const { test, expect } = require('../../fixtures/test');
const { roleCredentials } = require('../../utils/assertions');

const roles = ['intern', 'supervisor', 'hr', 'admin'];

test.describe('Authentication', () => {
    for (const role of roles) {
        test(`valid login for ${role}`, async ({ loginPage, page }) => {
            const credentials = roleCredentials(role);

            await loginPage.goto();
            await loginPage.login(credentials.email, credentials.password);
            await loginPage.expectSignedIn(role);

            if (role === 'admin') {
                await expect(page).toHaveURL(/\/admin/);
            }
        });
    }

    test('invalid login shows an error', async ({ loginPage }) => {
        await loginPage.goto();
        await loginPage.login('wrong-user@example.com', 'wrong-password');
        await loginPage.expectInvalidLogin();
    });

    test('logout works', async ({ loginPage }) => {
        const credentials = roleCredentials('admin');

        await loginPage.goto();
        await loginPage.login(credentials.email, credentials.password);
        await loginPage.expectSignedIn('admin');
        await loginPage.logout();
        await expect(loginPage.page.getByRole('heading', { name: /sign in/i })).toBeVisible();
    });

    test('forgot password page renders and validates submit flow', async ({ loginPage, page }) => {
        await loginPage.goto();
        await loginPage.openForgotPassword();

        await expect(page).toHaveURL(/\/forgot-password/);
        await expect(page.getByRole('heading', { name: /forgot password/i })).toBeVisible();

        await page.getByPlaceholder('johndoe@example.com').fill(roleCredentials('intern').email);
        await page.getByRole('button', { name: /send reset link|processing/i }).click();

        try {
            await expect(page).toHaveURL(/\/reset-password/, { timeout: 5_000 });
        } catch {
            await expect(page.getByText(/link dispatched|verification code|return to login/i).first()).toBeVisible();
        }
    });
});
