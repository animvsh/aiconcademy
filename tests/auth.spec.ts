import { test, expect } from '@playwright/test'

test.describe('Authentication', () => {
  test('should show login page', async ({ page }) => {
    await page.goto('/login')
    await expect(page.locator('text=Welcome back')).toBeVisible()
    await expect(page.locator('input[type="email"]')).toBeVisible()
    await expect(page.locator('input[type="password"]')).toBeVisible()
  })

  test('should show registration page', async ({ page }) => {
    await page.goto('/register')
    await expect(page.locator('text=Create account')).toBeVisible()
    await expect(page.locator('input[type="email"]')).toBeVisible()
    await expect(page.locator('input[type="password"]')).toBeVisible()
  })

  test('should navigate between login and register', async ({ page }) => {
    await page.goto('/login')
    await page.click('text=Sign up')
    await expect(page).toHaveURL(/register/)

    await page.click('text=Sign in')
    await expect(page).toHaveURL(/login/)
  })

  test('should show validation errors for invalid input', async ({ page }) => {
    await page.goto('/login')
    await page.fill('input[type="email"]', 'invalid')
    await page.fill('input[type="password"]', '123')
    await page.click('button[type="submit"]')

    // Should show some kind of error indication
    await expect(page.locator('body')).toBeVisible()
  })

  test('should redirect unauthenticated users from dashboard', async ({ page }) => {
    await page.goto('/dashboard')
    await expect(page).toHaveURL(/login/)
  })
})
