const { test } = require('../../fixtures/test');
const { getStorageStatePath } = require('../../utils/env');

test.use({ storageState: getStorageStatePath('intern') });

test.describe('CV Builder workflows', () => {
    test('open CV Builder, save a draft, and export JSON', async ({ cvBuilderPage }) => {
        await test.step('Open the builder and confirm the page renders', async () => {
            await cvBuilderPage.goto();
        });

        await test.step('Fill the core personal details', async () => {
            await cvBuilderPage.fillBasicDetails();
        });

        await test.step('Save a draft through the visible builder controls', async () => {
            await cvBuilderPage.saveDraft();
        });

        await test.step('Open customization tools and export a JSON backup', async () => {
            await cvBuilderPage.openCustomization();
            await cvBuilderPage.exportJson();
        });
    });
});
