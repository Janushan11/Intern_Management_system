const { test, expect } = require('../../fixtures/test');
const { getStorageStatePath } = require('../../utils/env');

test.use({ storageState: getStorageStatePath('supervisor') });

test.describe('Supervisor workflows', () => {
    test('view pending connection requests page', async ({ supervisorPage, page }) => {
        await supervisorPage.gotoConnections();
        await expect(page.getByText(/pending review|no pending requests/i).first()).toBeVisible();
    });

    test('view pending diary submissions', async ({ supervisorPage, page }) => {
        await supervisorPage.gotoDiaryFeed();
        await expect(page.getByText(/no pending submissions|approve|reject/i).first()).toBeVisible();
    });

    test('approve or reject a diary submission when available', async ({ supervisorPage }) => {
        await supervisorPage.gotoDiaryFeed();
        const result = await supervisorPage.respondToFirstDiary();
        if (result.skipped) {
            test.skip(true, result.reason);
        }
    });

    test('view pending leave requests', async ({ supervisorPage, page }) => {
        await supervisorPage.gotoLeaveRequests();
        await expect(page.getByText(/no pending requests|approve request|reject request/i).first()).toBeVisible();
    });

    test('approve or reject a leave request when available', async ({ supervisorPage }) => {
        await supervisorPage.gotoLeaveRequests();
        const result = await supervisorPage.respondToFirstLeave();
        if (result.skipped) {
            test.skip(true, result.reason);
        }
    });
});
