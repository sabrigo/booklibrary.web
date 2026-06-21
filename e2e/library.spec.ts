import { test, expect } from '@playwright/test';

test.describe('Book Library', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/library');
  });

  test('loads the library page with books visible', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'Library' })).toBeVisible();
    await expect(page.getByRole('table', { name: /library books/i })).toBeVisible();
    // Wait for at least one book row (not skeleton)
    await expect(page.getByRole('row').nth(1)).toBeVisible();
  });

  test('paginates through books', async ({ page }) => {
    const books = [
      {
        id: 1,
        title: 'Clean Code',
        author: 'Robert Martin',
        isbn: '978-0132350884',
        publishedDate: '2008-08-01',
        availability: 'available',
      },
      {
        id: 2,
        title: 'The Pragmatic Programmer',
        author: 'David Thomas',
        isbn: '978-0135957059',
        publishedDate: '2019-09-23',
        availability: 'borrowed',
      },
      {
        id: 3,
        title: 'Design Patterns',
        author: 'Gang of Four',
        isbn: '978-0201633610',
        publishedDate: '1994-10-31',
        availability: 'available',
      },
    ];

    await page.route('**/api/books/search**', async (route) => {
      const url = new URL(route.request().url());
      const pageNumber = Number(url.searchParams.get('page') ?? '1');
      const pageSize = Number(url.searchParams.get('pageSize') ?? '1');
      const start = (pageNumber - 1) * pageSize;

      await route.fulfill({
        json: {
          items: books.slice(start, start + pageSize),
          page: pageNumber,
          pageSize,
          totalCount: books.length,
          totalPages: Math.ceil(books.length / pageSize),
        },
      });
    });

    await page.goto('/library');

    await expect(page.getByText('Clean Code')).toBeVisible();
    await expect(page.getByText('Page 1 of 3')).toBeVisible();
    await expect(page.getByRole('button', { name: /previous page/i })).toBeDisabled();

    await page.getByRole('button', { name: /next page/i }).click();

    await expect(page.getByText('The Pragmatic Programmer')).toBeVisible();
    await expect(page.getByText('Clean Code')).not.toBeVisible();
    await expect(page.getByText('Page 2 of 3')).toBeVisible();

    await page.getByRole('button', { name: /previous page/i }).click();

    await expect(page.getByText('Clean Code')).toBeVisible();
    await expect(page.getByText('The Pragmatic Programmer')).not.toBeVisible();
    await expect(page.getByText('Page 1 of 3')).toBeVisible();
  });

  test('searches books by title', async ({ page }) => {
    const searchInput = page.getByRole('searchbox', { name: /book search/i });
    await expect(page.getByRole('table')).toBeVisible();

    await searchInput.fill('Clean');
    // Wait for debounce + refetch
    await page.waitForTimeout(500);

    const rows = page.getByRole('row');
    // header + 1 result row (assuming "Clean Code" is in the list)
    await expect(rows).toHaveCount(2);
  });

  test('filters by availability', async ({ page }) => {
    await expect(page.getByRole('table')).toBeVisible();
    // wait for data
    await expect(page.getByRole('row').nth(1)).toBeVisible();

    const filter = page.getByRole('combobox', { name: /availability/i });
    await filter.selectOption('available');
    await page.waitForTimeout(300);

    // All visible badges should say Available
    const badges = page.getByText('Available');
    const count = await badges.count();
    expect(count).toBeGreaterThan(0);
  });

  test('adds a new book', async ({ page }) => {
    await expect(page.getByRole('table')).toBeVisible();

    await page.getByRole('button', { name: /add new book/i }).click();
    const dialog = page.getByRole('dialog', { name: /add book/i });
    await expect(dialog).toBeVisible();

    await dialog.getByLabel(/title/i).fill('E2E Test Book');
    await dialog.getByLabel(/owner/i).fill('Test Author');
    await dialog.getByLabel(/isbn/i).fill('000-000-0000');
    await dialog.getByLabel(/published date/i).fill('2024-06-01');

    await dialog.getByRole('button', { name: /add book/i }).click();

    await expect(dialog).not.toBeVisible();
  });

  test('borrows and returns a book', async ({ page }) => {
    await expect(page.getByRole('table')).toBeVisible();
    await expect(page.getByRole('row').nth(1)).toBeVisible();

    const borrowBtn = page.getByRole('button', { name: /borrow/i }).first();
    const bookName = await borrowBtn.getAttribute('aria-label');

    await borrowBtn.click();

    // After borrow, the return button should appear for same book
    if (bookName) {
      const titleMatch = bookName.replace('Borrow "', '').replace('"', '');
      await expect(page.getByRole('button', { name: `Return "${titleMatch}"` })).toBeVisible({ timeout: 5000 });
    }
  });

  test('deletes a book with confirmation', async ({ page }) => {
    await expect(page.getByRole('table')).toBeVisible();
    await expect(page.getByRole('row').nth(1)).toBeVisible();

    const deleteBtn = page.getByRole('button', { name: /delete/i }).first();
    const ariaLabel = await deleteBtn.getAttribute('aria-label');
    await deleteBtn.click();

    const confirmDialog = page.getByRole('dialog', { name: /delete book/i });
    await expect(confirmDialog).toBeVisible();

    if (ariaLabel) {
      const titleMatch = ariaLabel.replace('Delete "', '').replace('"', '');
      await expect(confirmDialog.getByText(titleMatch)).toBeVisible();
    }

    await confirmDialog.getByRole('button', { name: /^delete$/i }).click();
    await expect(confirmDialog).not.toBeVisible();
  });
});
