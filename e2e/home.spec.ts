import { test, expect } from '@playwright/test'

test('home renders the hero with equal-peer links to the portfolio and the garden', async ({ page }) => {
  await page.goto('/')

  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()

  const projectsLink = page.getByRole('link', { name: 'View projects' })
  const notesLink = page.getByRole('link', { name: 'Read the notes' })
  await expect(projectsLink).toBeVisible()
  await expect(projectsLink).toHaveAttribute('href', '/projects')
  await expect(notesLink).toBeVisible()
  await expect(notesLink).toHaveAttribute('href', '/notes')

  // Featured projects section links through to the example case study.
  const featuredProject = page.getByRole('link', { name: 'Example Project' })
  await expect(featuredProject).toBeVisible()
  await expect(featuredProject).toHaveAttribute('href', '/projects/example')

  // Recent notes section links through to both fixture notes.
  await expect(page.getByRole('link', { name: 'Ownership' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Rust Notes' })).toBeVisible()

  await projectsLink.click()
  await expect(page.getByRole('heading', { level: 1, name: 'Projects' })).toBeVisible()

  await page.goto('/')
  await notesLink.click()
  await expect(page.getByRole('heading', { level: 1, name: 'Notes' })).toBeVisible()
})
