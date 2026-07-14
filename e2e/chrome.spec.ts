import { test, expect } from '@playwright/test'

test('nav links to the portfolio and the garden are visible on the home page', async ({ page }) => {
  await page.goto('/')

  const nav = page.getByRole('navigation', { name: 'Main' })
  await expect(nav.getByRole('link', { name: 'Projects', exact: true })).toBeVisible()
  await expect(nav.getByRole('link', { name: 'Notes', exact: true })).toBeVisible()
})

test('nav links to the portfolio and the garden are visible on a note page', async ({ page }) => {
  await page.goto('/notes/engineering/rust')

  const nav = page.getByRole('navigation', { name: 'Main' })
  await expect(nav.getByRole('link', { name: 'Projects', exact: true })).toBeVisible()
  await expect(nav.getByRole('link', { name: 'Notes', exact: true })).toBeVisible()
})
