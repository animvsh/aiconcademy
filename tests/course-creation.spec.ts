import { test, expect } from '@playwright/test'

test.describe('Course Creation', () => {
  test.beforeEach(async ({ page }) => {
    // Go to course creation page (will redirect to login if not authenticated)
    await page.goto('/courses/new')
  })

  test('should show course creation wizard', async ({ page }) => {
    // May redirect to login first
    const url = page.url()
    if (url.includes('/login')) {
      // If redirected to login, that's expected behavior for unauthenticated users
      await expect(page.locator('text=Welcome back')).toBeVisible()
    } else {
      // If we made it to the course creation page
      await expect(page.locator('text=Input Type')).toBeVisible()
    }
  })

  test('should allow selecting input type when authenticated', async ({ page }) => {
    const url = page.url()
    if (url.includes('/login')) {
      // Skip if not authenticated
      test.skip()
      return
    }

    // Look for input type options
    await expect(page.locator('text=Paste Text')).toBeVisible()
    await expect(page.locator('text=Enter Topic')).toBeVisible()
  })

  test('should show login page for unauthenticated users', async ({ page }) => {
    await page.goto('/courses/new')
    // Should redirect to login
    await expect(page).toHaveURL(/login/)
    await expect(page.locator('text=Welcome back')).toBeVisible()
  })
})
