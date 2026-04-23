const { expect } = require('@playwright/test');
const { getRoleCredentials } = require('./env');

async function expectRedirectedToLogin(page) {
    await expect(page).toHaveURL(/\/login(?:\?|$)/);
    await expect(page.getByRole('heading', { name: /sign in/i })).toBeVisible();
}

async function expectHeadingVisible(page, patterns) {
    for (const pattern of patterns) {
        const heading = page.getByRole('heading', { name: pattern });
        if (await heading.count()) {
            await expect(heading.first()).toBeVisible();
            return;
        }
    }

    throw new Error(`Could not find any expected heading: ${patterns.map(String).join(', ')}`);
}

async function expectToastOrMessageVisible(page, patterns) {
    for (const pattern of patterns) {
        const target = page.getByText(pattern, { exact: false });
        if (await target.count()) {
            await expect(target.first()).toBeVisible();
            return;
        }
    }

    throw new Error(`Could not find any expected message: ${patterns.map(String).join(', ')}`);
}

async function expectCollectionNotEmpty(locator, description = 'collection') {
    await expect(locator.first(), `${description} should contain at least one visible item`).toBeVisible();
}

function roleCredentials(role) {
    return getRoleCredentials(String(role || '').trim().toLowerCase());
}

module.exports = {
    expectRedirectedToLogin,
    expectHeadingVisible,
    expectToastOrMessageVisible,
    expectCollectionNotEmpty,
    roleCredentials,
};
