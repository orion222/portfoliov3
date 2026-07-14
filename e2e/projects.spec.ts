import { test, expect } from '@playwright/test'

test('projects index lists the example project as a card linking to its case study', async ({ page }) => {
  await page.goto('/projects')
  await expect(page.getByRole('heading', { level: 1, name: 'Projects' })).toBeVisible()

  const link = page.getByRole('link', { name: 'Example Project' })
  await expect(link).toBeVisible()
  await expect(link).toHaveAttribute('href', '/projects/example')

  await link.click()
  await expect(page.getByRole('heading', { level: 1, name: 'Example Project' })).toBeVisible()
})
