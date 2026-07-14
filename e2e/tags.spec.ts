import { test, expect } from '@playwright/test'

test('tag page lists notes carrying that tag', async ({ page }) => {
  // rust.md has tags [rust, systems]; ownership.md has tags [rust].
  await page.goto('/notes/tags/rust')
  await expect(page.getByRole('heading', { level: 1, name: '#rust' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Rust Notes' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Ownership' })).toBeVisible()

  // systems is only on rust.md, so only that note should be listed.
  await page.goto('/notes/tags/systems')
  await expect(page.getByRole('heading', { level: 1, name: '#systems' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Rust Notes' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Ownership' })).not.toBeVisible()
})

test('tag page 404s for an unknown tag', async ({ page }) => {
  const response = await page.goto('/notes/tags/does-not-exist')
  expect(response?.status()).toBe(404)
})
