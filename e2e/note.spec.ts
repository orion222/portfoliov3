import { test, expect } from '@playwright/test'

test('note page renders the title', async ({ page }) => {
  await page.goto('/notes/engineering/rust')
  await expect(page.getByRole('heading', { level: 1, name: 'Rust Notes' })).toBeVisible()
})

test('note page shows backlinks for notes that are linked to', async ({ page }) => {
  // ownership.md links to rust via [[Rust Notes]], so rust's page should
  // list ownership under "Linked mentions".
  await page.goto('/notes/engineering/rust')
  await expect(page.getByText('Linked mentions')).toBeVisible()
  await expect(page.getByRole('link', { name: 'Ownership' })).toBeVisible()

  // And the ownership note itself should render the rendered wikilink to rust.
  await page.goto('/notes/engineering/ownership')
  await expect(page.getByRole('heading', { level: 1, name: 'Ownership' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Rust Notes' })).toBeVisible()
})
