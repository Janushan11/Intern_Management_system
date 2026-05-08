const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { test } = require('@playwright/test');
const { loginThroughUi } = require('../utils/auth');
const { getStorageStatePath } = require('../utils/env');

const roles = ['intern', 'supervisor', 'hr', 'admin'];

test('create reusable storage states for seeded roles', async ({ browser }) => {
    // Seed deterministic E2E records first so the role sessions land in a known environment.
    execFileSync(process.execPath, [path.join(__dirname, '../utils/seed-e2e-data.js')], {
        cwd: path.resolve(__dirname, '../..'),
        stdio: 'inherit',
    });

    // Each role is logged in once through the real UI, then persisted for reuse.
    for (const role of roles) {
        const context = await browser.newContext();
        const page = await context.newPage();

        await loginThroughUi(page, role);
        await context.storageState({ path: getStorageStatePath(role) });

        if (!fs.existsSync(getStorageStatePath(role))) {
            throw new Error(`Expected storage state to be written for role: ${role}`);
        }

        await context.close();
    }
});
