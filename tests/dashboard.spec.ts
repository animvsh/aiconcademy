import { test, expect } from '@playwright/test'

test.describe('Dashboard (requires auth)', () => {
  // These tests verify the UI structure when accessed
  // In a full implementation, you'd mock authentication

  test('dashboard route exists', async ({ page }) => {
    const response = await page.goto('/dashboard')
    // Should either show dashboard or redirect to login
    expect(response?.status()).toBeLessThan(500)
  })

  test('courses route exists', async ({ page }) => {
    const response = await page.goto('/courses')
    expect(response?.status()).toBeLessThan(500)
  })

  test('practice route exists', async ({ page }) => {
    const response = await page.goto('/practice')
    expect(response?.status()).toBeLessThan(500)
  })

  test('profile route exists', async ({ page }) => {
    const response = await page.goto('/profile')
    expect(response?.status()).toBeLessThan(500)
  })

  test('course creation route exists', async ({ page }) => {
    const response = await page.goto('/courses/new')
    expect(response?.status()).toBeLessThan(500)
  })
})

test.describe('API Routes', () => {
  test('dashboard API returns 401 when not authenticated', async ({ request }) => {
    const response = await request.get('/api/dashboard')
    expect(response.status()).toBe(401)
  })

  test('courses API returns 401 when not authenticated', async ({ request }) => {
    const response = await request.get('/api/courses')
    expect(response.status()).toBe(401)
  })

  test('practice API returns 401 when not authenticated', async ({ request }) => {
    const response = await request.get('/api/practice')
    expect(response.status()).toBe(401)
  })

  test('profile API returns 401 when not authenticated', async ({ request }) => {
    const response = await request.get('/api/profile')
    expect(response.status()).toBe(401)
  })

  test('register API accepts POST requests', async ({ request }) => {
    const response = await request.post('/api/auth/register', {
      data: {
        email: 'test@test.com',
        password: 'testpassword123',
        name: 'Test User',
      },
    })
    // Should either create user or return validation error, not 500
    expect(response.status()).toBeLessThan(500)
  })
})
