import { test, expect, type Page } from '@playwright/test';

/** Role cards currently displayed; hidden (filtered-out) cards are excluded. */
const visibleCards = (page: Page) => page.locator('[data-testid="role-card"]:visible');

test.describe('Role filters', () => {
    test.beforeEach(async ({ page }) => {
        await page.goto('/');
    });

    test('filters by department', async ({ page }) => {
        await page.getByTestId('department-filter').selectOption('Technology');
        const cards = visibleCards(page);
        await expect(cards).not.toHaveCount(0);
        for (const card of await cards.all()) {
            await expect(card.getByTestId('role-department')).toHaveText('Technology');
        }
    });

    test('filters by location region', async ({ page }) => {
        await page.getByTestId('location-filter').selectOption('Remote');
        const cards = visibleCards(page);
        await expect(cards).not.toHaveCount(0);
        for (const card of await cards.all()) {
            await expect(card.getByTestId('role-location')).toContainText('Remote');
        }
    });

    test('combines filters with OR and resets', async ({ page }) => {
        const total = await visibleCards(page).count();
        await page.getByTestId('department-filter').selectOption('Technology');
        const departmentCount = await visibleCards(page).count();
        await page.getByTestId('location-filter').selectOption('Remote');
        const combinedCount = await visibleCards(page).count();
        expect(combinedCount).toBeGreaterThanOrEqual(departmentCount);

        await page.getByTestId('filters-reset').click();
        await expect(page.getByTestId('department-filter')).toHaveValue('');
        await expect(page.getByTestId('location-filter')).toHaveValue('');
        await expect(visibleCards(page)).toHaveCount(total);
    });

    test('combined filters show roles matching either department or location', async ({ page }) => {
        await page.getByTestId('department-filter').selectOption('Finance');
        await page.getByTestId('location-filter').selectOption('Remote');
        const cards = visibleCards(page);
        await expect(cards).toHaveCount(4);
        await expect(page.getByTestId('filter-results-count')).toHaveText('Showing 4 of 14 roles');
        for (const card of await cards.all()) {
            const department = await card.getByTestId('role-department').textContent();
            const location = await card.getByTestId('role-location').textContent();
            expect(department === 'Finance' || /^Remote/.test(location ?? '')).toBe(true);
        }
    });

    test('shows an empty state when no roles match and can reset', async ({ page }) => {
        const total = await visibleCards(page).count();
        // The UI only offers values from real postings, so add an unmatched option.
        await page.getByTestId('department-filter').evaluate((select: HTMLSelectElement) => {
            select.add(new Option('Legal', 'Legal'));
        });
        await page.getByTestId('department-filter').selectOption('Legal');
        await expect(page.getByTestId('filter-empty-text')).toBeVisible();
        await expect(visibleCards(page)).toHaveCount(0);

        await page.getByTestId('filter-empty-reset').click();
        await expect(visibleCards(page)).toHaveCount(total);
    });
});
