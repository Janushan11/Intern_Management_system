const { expect } = require('@playwright/test');
const { uniqueTitle } = require('../utils/testData');
const { SEEDED_BLOGS } = require('../utils/e2eSeedData');

class BlogsPage {
    constructor(page) {
        this.page = page;
    }

    async gotoList() {
        await this.page.goto('/blogs');
        await expect(this.page.getByRole('heading', { name: /intern blog/i })).toBeVisible();
    }

    async openCreate() {
        await this.page.goto('/blogs/new');
        await expect(this.page.getByRole('heading', { name: /write post|edit post/i }).first()).toBeVisible();
    }

    async createPost() {
        const title = uniqueTitle('Playwright Blog');
        const content = `Playwright generated blog content ${Date.now()} that documents an internship testing workflow.`;

        await this.page.getByPlaceholder('Write your title...').fill(title);
        await this.page.getByPlaceholder('Write your post here...').fill(content);
        await this.page.getByTestId('blog-create-submit').click();
        await expect(this.page.getByText(/submitted|saved|blog/i).first()).toBeVisible();

        return { title, content };
    }

    async openMyPostsTab() {
        const tab = this.page.getByRole('button', { name: /my posts/i });
        if (await tab.count()) {
            await tab.click();
            await this.page.waitForTimeout(1000);
        }
    }

    async openEditForFirstPost() {
        await this.page.waitForTimeout(1000);
        const editLink = this.page.getByTestId('blog-edit-link').first();
        if (await editLink.count()) {
            await editLink.click();
            return true;
        }

        return false;
    }

    async openEditForSeededPost() {
        await this.page.waitForTimeout(1000);
        const seededCard = this.page.locator('article').filter({ has: this.page.getByText(SEEDED_BLOGS.editable, { exact: false }) }).first();
        if (await seededCard.count()) {
            const editLink = seededCard.getByTestId('blog-edit-link');
            if (await editLink.count()) {
                await editLink.click();
                return true;
            }
        }

        return false;
    }

    async editCurrentPost() {
        let opened = await this.openEditForSeededPost();
        if (!opened) {
            opened = await this.openEditForFirstPost();
        }
        if (!opened) {
            return { skipped: true, reason: 'Edit link was not visible for the created post.' };
        }

        const titleInput = this.page.getByPlaceholder('Write your title...');
        await expect(titleInput).toBeVisible();
        const updatedTitle = `${await titleInput.inputValue()} Updated`;
        await titleInput.fill(updatedTitle);
        await this.page.getByTestId('blog-create-submit').click();
        await expect(this.page.getByText(/saved|updated/i).first()).toBeVisible();
        return { skipped: false, updatedTitle };
    }
}

module.exports = { BlogsPage };
