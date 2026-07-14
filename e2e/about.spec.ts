import { test, expect } from '@playwright/test'

test('about page renders the h1 heading', async ({ page }) => {
  await page.goto('/about')
  await expect(page.getByRole('heading', { level: 1, name: 'About' })).toBeVisible()
})
