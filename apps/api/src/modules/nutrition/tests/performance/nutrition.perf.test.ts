import { describe, test, beforeAll, afterAll, expect } from 'vitest'
import request from 'supertest'
import app from '../../../../app.js'
import { BASE_API_URL } from '@/constants/global/baseURL.js'
import { setupTestUser, cleanupTestUser } from '../../../../tests/auth.helper.js'

describe('Nutrition Module — Performance & Latency Tests (RNF02)', () => {
	let userContext: Awaited<ReturnType<typeof setupTestUser>>

	beforeAll(async () => {
		userContext = await setupTestUser()
	})

	afterAll(async () => {
		if (userContext) {
			await cleanupTestUser(userContext.user.id, userContext.cookie)
		}
	})

	test('GET /nutrition/food-catalog (pg_trgm search across 597 TACO foods) < 200 ms', async () => {
		const start = performance.now()
		const res = await request(app)
			.get(`${BASE_API_URL}/nutrition/food-catalog?name=frango`)
			.set('Cookie', userContext.cookie || '')
		expect(res.status).toBe(200)
		expect(performance.now() - start).toBeLessThan(200)
	})

	test('GET /nutrition/diets (user-scoped diets list) < 150 ms', async () => {
		const start = performance.now()
		const res = await request(app)
			.get(`${BASE_API_URL}/nutrition/diets`)
			.set('Cookie', userContext.cookie || '')
		expect(res.status).toBe(200)
		expect(performance.now() - start).toBeLessThan(150)
	})

	test('GET /nutrition/diet-logs (composite index [userId, date]) < 150 ms', async () => {
		const start = performance.now()
		const res = await request(app)
			.get(`${BASE_API_URL}/nutrition/diet-logs`)
			.set('Cookie', userContext.cookie || '')
		expect(res.status).toBe(200)
		expect(performance.now() - start).toBeLessThan(150)
	})
})
