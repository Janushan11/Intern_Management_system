const { expect } = require('@playwright/test');

class PublicPage {
    constructor(page) {
        this.page = page;
    }

    async gotoHome() {
        await this.page.goto('/');
        await expect(this.page).toHaveURL(/\/$/);
    }

    async gotoAbout() {
        await this.page.goto('/about');
    }

    async gotoContact() {
        await this.page.goto('/contact');
    }

    async gotoBlogs() {
        await this.page.goto('/blogs');
    }

    async gotoFeedback() {
        await this.page.goto('/feedback');
    }

    async expectHomeLoaded() {
        await expect(this.page.getByRole('link', { name: /internships/i }).first()).toBeVisible();
    }

    async expectAboutLoaded() {
        await expect(this.page.getByRole('heading', { name: /about skill nest/i }).first()).toBeVisible();
    }

    async expectContactLoaded() {
        await expect(this.page.getByPlaceholder(/network@node\.com/i)).toBeVisible();
    }

    async expectBlogsLoaded() {
        await expect(this.page.getByRole('heading', { name: /intern blog/i })).toBeVisible();
    }

    async expectFeedbackLoaded() {
        await expect(this.page.getByRole('heading', { name: /share your feedback|public feedback/i }).first()).toBeVisible();
    }
}

module.exports = { PublicPage };
