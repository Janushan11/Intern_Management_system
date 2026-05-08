const { expect } = require('@playwright/test');
const { buildLeaveReason, todayIsoDate } = require('../utils/testData');

class LeavePage {
    constructor(page) {
        this.page = page;
    }

    async goto() {
        await this.page.goto('/intern/apply-leave');
        await expect(this.page.getByText(/apply for leave/i)).toBeVisible();
    }

    async submitLeaveRequest() {
        const startDate = todayIsoDate();

        await this.page.getByTestId('leave-start-date').fill(startDate);
        await this.page.getByTestId('leave-end-date').fill(startDate);
        await this.page.getByPlaceholder(/grounds for this request/i).fill(buildLeaveReason());
        await this.page.getByTestId('leave-submit').click();
        await expect(this.page.getByText(/leave request/i).first()).toBeVisible();
    }
}

module.exports = { LeavePage };
