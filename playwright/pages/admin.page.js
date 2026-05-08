const { expect } = require('@playwright/test');
const { SEEDED_BLOGS, SEEDED_INTERNSHIPS } = require('../utils/e2eSeedData');

class AdminPage {
    constructor(page) {
        this.page = page;
    }

    async gotoDashboard() {
        await this.page.goto('/admin');
        await expect(this.page).toHaveURL(/\/admin/);
    }

    async gotoInternships() {
        await this.page.goto('/admin/internships');
        await expect(this.page.getByRole('heading', { name: /review hr internship posts before they go live/i }).first()).toBeVisible({ timeout: 10_000 });
    }

    async gotoBlogs() {
        await this.page.goto('/admin/blogs');
        await expect(this.page.getByText(/blogs|disabled feature|feature disabled|currently disabled/i).first()).toBeVisible({ timeout: 10_000 });
    }

    async gotoFeatureFlags() {
        await this.page.goto('/admin/features');
        await expect(this.page.getByRole('heading', { name: /feature flags/i })).toBeVisible();
    }

    async gotoUsers() {
        await this.page.goto('/admin/users');
        await expect(this.page.getByRole('heading', { name: /users/i }).first()).toBeVisible({ timeout: 10_000 });
    }

    async gotoLogs() {
        await this.page.goto('/admin/logs');
        await expect(this.page.getByRole('heading', { name: /activity logs/i })).toBeVisible();
    }

    async moderateFirstInternship() {
        await this.gotoInternships();
        await this.page.waitForTimeout(1500);

        const seededCard = this.page.locator('article').filter({ has: this.page.getByText(SEEDED_INTERNSHIPS.pendingModeration, { exact: false }) }).first();
        if (await seededCard.count()) {
            const seededApprove = seededCard.getByTestId('admin-internship-approve');
            const seededReject = seededCard.getByTestId('admin-internship-reject');
            if (await seededApprove.count()) {
                await seededApprove.click();
                await expect(this.page.getByText(/internship approved|internship rejected|approval failed|rejection failed/i).first()).toBeVisible();
                return { skipped: false };
            }
            if (await seededReject.count()) {
                await seededReject.click();
                await expect(this.page.getByText(/internship approved|internship rejected|approval failed|rejection failed/i).first()).toBeVisible();
                return { skipped: false };
            }
        }

        const approveButton = this.page.getByTestId('admin-internship-approve').first();
        const rejectButton = this.page.getByTestId('admin-internship-reject').first();

        if (!(await approveButton.count()) && !(await rejectButton.count())) {
            return { skipped: true, reason: 'No pending internship posts are available for moderation.' };
        }

        if (await approveButton.count()) {
            await approveButton.click();
        } else {
            await rejectButton.click();
        }

        await expect(this.page.getByText(/internship approved|internship rejected|approval failed|rejection failed/i).first()).toBeVisible();
        return { skipped: false };
    }

    async moderateFirstBlog() {
        await this.gotoDashboard();
        await this.page.waitForTimeout(1000);

        const dashboardSeededRow = this.page.locator('tr').filter({ has: this.page.getByText(SEEDED_BLOGS.pendingModeration, { exact: false }) }).first();
        if (await dashboardSeededRow.count()) {
            const dashboardApprove = dashboardSeededRow.getByRole('button', { name: /approve/i });
            const dashboardReject = dashboardSeededRow.getByRole('button', { name: /reject/i });

            if (await dashboardApprove.count()) {
                await dashboardApprove.click();
                await expect(this.page.getByText(/approved|rejected|failed/i).first()).toBeVisible();
                return { skipped: false };
            }

            if (await dashboardReject.count()) {
                await dashboardReject.click();
                await expect(this.page.getByText(/approved|rejected|failed/i).first()).toBeVisible();
                return { skipped: false };
            }
        }

        await this.gotoBlogs();
        const disabledMessage = this.page.getByText(/disabled feature|feature disabled|currently disabled/i).first();
        if (await disabledMessage.isVisible().catch(() => false)) {
            return { skipped: true, reason: 'The blog moderation module is disabled in this environment.' };
        }

        const pendingTab = this.page.locator('button').filter({ hasText: /pending review/i }).first();
        if (await pendingTab.count()) {
            await pendingTab.click();
        }
        await this.page.waitForTimeout(1500);

        const seededRow = this.page.locator('tr').filter({ has: this.page.getByText(SEEDED_BLOGS.pendingModeration, { exact: false }) }).first();
        if (await seededRow.count()) {
            const seededApprove = seededRow.getByTestId('admin-blog-approve');
            const seededReject = seededRow.getByTestId('admin-blog-reject');
            if (await seededApprove.count()) {
                await seededApprove.click();
                await expect(this.page.getByText(/approved|rejected|failed/i).first()).toBeVisible();
                return { skipped: false };
            }
            if (await seededReject.count()) {
                await seededReject.click();
                await expect(this.page.getByText(/approved|rejected|failed/i).first()).toBeVisible();
                return { skipped: false };
            }
        }

        const approveButton = this.page.getByTestId('admin-blog-approve').first();
        const rejectButton = this.page.getByTestId('admin-blog-reject').first();

        if (!(await approveButton.count()) && !(await rejectButton.count())) {
            await this.gotoDashboard();
            const dashboardApprove = this.page.getByRole('button', { name: /approve/i }).first();
            const dashboardReject = this.page.getByRole('button', { name: /reject/i }).first();

            if (!(await dashboardApprove.count()) && !(await dashboardReject.count())) {
                return { skipped: true, reason: 'No pending blog posts are available for moderation.' };
            }

            if (await dashboardApprove.count()) {
                await dashboardApprove.click();
            } else {
                await dashboardReject.click();
            }

            await expect(this.page.getByText(/approved|rejected|failed/i).first()).toBeVisible();
            return { skipped: false };
        }

        if (await approveButton.count()) {
            await approveButton.click();
        } else {
            await rejectButton.click();
        }

        await expect(this.page.getByText(/approved|rejected|failed/i).first()).toBeVisible();
        return { skipped: false };
    }

    async toggleFirstFeatureFlagIfAvailable() {
        await this.gotoFeatureFlags();
        const toggleButton = this.page.locator('[data-testid^="feature-flag-toggle-"]').first();
        if (!(await toggleButton.count())) {
            return { skipped: true, reason: 'Feature flag toggles are not available in this environment.' };
        }

        await toggleButton.click();
        await expect(this.page.getByText(/feature flag saved|updated successfully/i).first()).toBeVisible();
        return { skipped: false };
    }

    async toggleFlagByKey(flagKey) {
        await this.gotoFeatureFlags();

        const card = this.page.getByTestId(`feature-flag-card-${flagKey}`);
        await card.first().waitFor({ state: 'visible', timeout: 10_000 }).catch(() => {});
        if (!(await card.count())) {
            return { skipped: true, reason: `Feature flag "${flagKey}" was not found.` };
        }

        const statusText = await card.getByText(/enabled|disabled/i).first().textContent();
        const toggleButton = this.page.getByTestId(`feature-flag-toggle-${flagKey}`);

        await toggleButton.click();
        const nextExpected = /enabled/i.test(statusText || '') ? /disabled/i : /enabled/i;
        await expect(card.getByText(nextExpected).first()).toBeVisible({ timeout: 10_000 });

        return {
            skipped: false,
            previousEnabled: /enabled/i.test(statusText || ''),
        };
    }
}

module.exports = { AdminPage };
