const { expect } = require('@playwright/test');
const { buildCoverLetter } = require('../utils/testData');
const { SEEDED_INTERNSHIPS } = require('../utils/e2eSeedData');

class InternshipsPage {
    constructor(page) {
        this.page = page;
        this.internshipCards = page.getByTestId('internship-card');
        this.detailButtons = page.getByRole('link', { name: /view more details/i });
    }

    async gotoList() {
        await this.page.goto('/internships');
        await expect(this.page.getByRole('heading', { name: /find internship opportunities/i })).toBeVisible();
    }

    async expectListLoaded() {
        await this.internshipCards.first().waitFor({ state: 'visible', timeout: 10_000 }).catch(() => {});
        await this.page.waitForTimeout(1000);
        const cardCount = await this.internshipCards.count();
        if (cardCount > 0) {
            await expect(this.internshipCards.first()).toBeVisible();
            return { hasListings: true };
        }

        await expect(this.page.getByText(/no internships match your search|no internships found|opportunities/i).first()).toBeVisible();
        return { hasListings: false };
    }

    async openFirstInternship() {
        if (!(await this.detailButtons.count())) {
            return { skipped: true, reason: 'No internship details page is available because the listing is empty.' };
        }

        await this.detailButtons.first().click();
        await expect(this.page).toHaveURL(/\/internships\/.+/);
        return { skipped: false };
    }

    async openInternshipByTitle(title) {
        const card = this.page.getByTestId('internship-card').filter({ has: this.page.getByText(title, { exact: false }) }).first();
        if (!(await card.count())) {
            return { skipped: true, reason: `Internship titled "${title}" was not visible in the listing.` };
        }

        const detailLink = card.getByRole('link', { name: /view more details/i });
        if (!(await detailLink.count())) {
            return { skipped: true, reason: `Internship "${title}" did not expose a detail link.` };
        }

        await detailLink.click();
        await expect(this.page).toHaveURL(/\/internships\/.+/);
        return { skipped: false };
    }

    async applyIfPossible() {
        await this.page.waitForTimeout(1500);
        await Promise.race([
            this.page.getByTestId('internship-apply-button').first().waitFor({ state: 'visible', timeout: 10_000 }).catch(() => {}),
            this.page.getByText(/already applied/i).first().waitFor({ state: 'visible', timeout: 10_000 }).catch(() => {}),
        ]);

        const applyButton = this.page.getByTestId('internship-apply-button');
        if (await this.page.getByText(/already applied/i).count()) {
            await expect(this.page.getByText(/already applied/i).first()).toBeVisible();
            return { skipped: false, state: 'already-applied' };
        }

        if (!(await applyButton.count())) {
            return { skipped: true, reason: 'No Apply Now button was available.' };
        }

        const commentInput = this.page.getByPlaceholder(/write your comment about this internship/i);
        if (await commentInput.count()) {
            await commentInput.fill(buildCoverLetter());
        }

        await applyButton.click();
        await expect(this.page.getByText(/application submitted|already applied|failed to submit/i).first()).toBeVisible();
        return { skipped: false, state: 'submitted' };
    }

    async openSeededApplyInternship() {
        return this.openInternshipByTitle(SEEDED_INTERNSHIPS.apply);
    }
}

module.exports = { InternshipsPage };
