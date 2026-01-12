import { test, expect } from '@playwright/test'

test.describe('Navigation', () => {
  test('should show 404 page for unknown routes', async ({ page }) => {
    await page.goto('/unknown-page-that-does-not-exist')
    await expect(page.locator('text=404')).toBeVisible()
    await expect(page.locator('text=Page Not Found')).toBeVisible()
  })

  test('should have working navigation links on 404', async ({ page }) => {
    await page.goto('/unknown-page')
    await expect(page.locator('text=Go to Dashboard')).toBeVisible()
    await expect(page.locator('text=Go Back')).toBeVisible()
  })

  test('auth pages should have proper branding', async ({ page }) => {
    await page.goto('/login')
    // Should have logo or brand element
    await expect(page.locator('body')).toContainText(/AIConcademy|Sign/i)
  })

  test('should switch between light and dark mode', async ({ page }) => {
    await page.goto('/login')

    // Get the initial theme
    const html = page.locator('html')
    const initialClass = await html.getAttribute('class')

    // Find and click theme toggle if visible
    const themeToggle = page.locator('[aria-label*="theme"], button:has([class*="moon"]), button:has([class*="sun"])')
    if (await themeToggle.count() > 0) {
      await themeToggle.first().click()

      // Check if class changed
      const newClass = await html.getAttribute('class')
      expect(newClass).not.toBe(initialClass)
    }
  })
})

test.describe('Responsive Design', () => {
  test('should work on mobile viewport', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 })
    await page.goto('/login')

    // Page should still be functional
    await expect(page.locator('input[type="email"]')).toBeVisible()
    await expect(page.locator('button[type="submit"]')).toBeVisible()
  })

  test('should work on tablet viewport', async ({ page }) => {
    await page.setViewportSize({ width: 768, height: 1024 })
    await page.goto('/login')

    // Page should still be functional
    await expect(page.locator('input[type="email"]')).toBeVisible()
  })

  test('should work on desktop viewport', async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 1080 })
    await page.goto('/login')

    // Page should still be functional
    await expect(page.locator('input[type="email"]')).toBeVisible()
  })
})
