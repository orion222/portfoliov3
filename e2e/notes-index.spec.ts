import { test, expect } from '@playwright/test'

test('notes index shows recently updated notes, a tag cloud, and the full index', async ({ page }) => {
  await page.goto('/notes')
  await expect(page.getByRole('heading', { level: 1, name: 'Notes' })).toBeVisible()

  // Both fixture notes should appear somewhere on the page (recent list +
  // all-notes index both link to them).
  await expect(page.getByRole('link', { name: 'Rust Notes' }).first()).toBeVisible()
  await expect(page.getByRole('link', { name: 'Ownership' }).first()).toBeVisible()

  // Tag cloud links to the tag pages.
  await expect(page.getByRole('link', { name: '#rust (2)' })).toBeVisible()
  await expect(page.getByRole('link', { name: '#systems (1)' })).toBeVisible()

  await page.getByRole('link', { name: '#rust (2)' }).click()
  await expect(page.getByRole('heading', { level: 1, name: '#rust' })).toBeVisible()
})
