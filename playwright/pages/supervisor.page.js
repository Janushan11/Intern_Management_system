const { expect } = require('@playwright/test');

class SupervisorPage {
    constructor(page) {
        this.page = page;
    }

    async gotoConnections() {
        await this.page.goto('/supervisor/connections');
        await expect(this.page.getByRole('heading', { name: /connection requests/i }).first()).toBeVisible({ timeout: 10_000 });
        await expect(this.page.getByTestId('connection-request-card').first()).toBeVisible({ timeout: 5000 }).catch(() => {});
    }

    async gotoDiaryFeed() {
        await this.page.goto('/supervisor/diary-feed');
        await expect(this.page.getByRole('heading', { name: /diary verification/i }).first()).toBeVisible({ timeout: 10_000 });
    }

    async gotoLeaveRequests() {
        await this.page.goto('/supervisor/leave-requests');
        await expect(this.page.getByRole('heading', { name: /leave requests/i }).first()).toBeVisible({ timeout: 10_000 });
    }

    async respondToFirstDiary() {
        await this.page.waitForTimeout(1500);
        const approveButton = this.page.getByRole('button', { name: /^approve$/i }).first();
        const rejectButton = this.page.getByRole('button', { name: /^reject$/i }).first();

        if (!(await approveButton.count()) && !(await rejectButton.count())) {
            return { skipped: true, reason: 'No pending diary submissions are available.' };
        }

        if (await approveButton.count()) {
            await approveButton.click();
        } else {
            await rejectButton.click();
        }

        await expect(this.page.getByText(/diary entry|successfully|no pending submissions/i).first()).toBeVisible();
        return { skipped: false };
    }

    async respondToFirstLeave() {
        await this.page.waitForTimeout(1500);
        const approveButton = this.page.getByRole('button', { name: /approve request/i }).first();
        const rejectButton = this.page.getByRole('button', { name: /reject request|decline request/i }).first();

        if (!(await approveButton.count()) && !(await rejectButton.count())) {
            return { skipped: true, reason: 'No pending leave requests are available.' };
        }

        if (await approveButton.count()) {
            await approveButton.click();
        } else {
            await rejectButton.click();
        }

        await expect(this.page.getByText(/leave request|successfully|no pending requests/i).first()).toBeVisible();
        return { skipped: false };
    }
}

module.exports = { SupervisorPage };
