const { expect } = require('@playwright/test');
const { roleCredentials } = require('../utils/assertions');

class LoginPage {
    constructor(page) {
        this.page = page;
        this.emailInput = page.getByTestId('login-email');
        this.passwordInput = page.getByTestId('login-password');
        this.submitButton = page.getByTestId('login-submit');
        this.forgotPasswordLink = page.getByRole('link', { name: /forgot password/i });
    }

    async goto() {
        await this.page.goto('/login');
        await expect(this.page.getByRole('heading', { name: /sign in/i })).toBeVisible();
    }

    async login(email, password) {
        await this.emailInput.fill(email);
        await this.passwordInput.fill(password);
        await this.submitButton.click();
    }

    async loginAs(role) {
        const credentials = roleCredentials(role);
        await this.goto();
        await this.login(credentials.email, credentials.password);
    }

    async expectInvalidLogin() {
        await expect(this.page.getByText(/invalid credentials|could not log in|login problem/i).first()).toBeVisible();
    }

    async openForgotPassword() {
        await this.forgotPasswordLink.click();
    }

    async logout() {
        // Admin has a visible sign-out control, so we prefer that path for stability.
        const profileMenuButton = this.page.getByTestId('profile-menu-button');
        if (await profileMenuButton.count()) {
            await profileMenuButton.click();
        }

        const signOutButton = this.page.getByRole('button', { name: /^sign out$/i });
        if (await signOutButton.count()) {
            await signOutButton.first().click();
        } else {
            await this.page.getByText(/sign out/i).first().click();
        }

        await this.page.getByTestId('logout-confirm').click();
        await expect(this.page).toHaveURL(/\/(?:login)?$/);
    }

    async expectSignedIn(role) {
        const normalizedRole = String(role || '').toLowerCase();

        if (normalizedRole === 'admin') {
            await expect(this.page).toHaveURL(/\/admin/, { timeout: 10_000 });
            return;
        }

        if (normalizedRole === 'supervisor') {
            await expect(this.page).toHaveURL(/\/supervisor/, { timeout: 10_000 });
            return;
        }

        if (normalizedRole === 'hr') {
            await expect(this.page).toHaveURL(/\/hr/, { timeout: 10_000 });
            return;
        }

        await expect(this.page).not.toHaveURL(/\/login/, { timeout: 10_000 });
    }
}

module.exports = { LoginPage };
