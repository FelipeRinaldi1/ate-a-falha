import { describe, test, beforeAll, afterAll, expect } from 'vitest'
import request from 'supertest'
import app from '../../../../app.js'
import { BASE_API_URL } from '@/constants/global/baseURL.js'
import { setupTestUser, cleanupTestUser } from '../../../../tests/auth.helper.js'

describe('User Module — Performance & Latency Tests (RNF02)', () => {
	let userContext: Awaited<ReturnType<typeof setupTestUser>>

	beforeAll(async () => {
		userContext = await setupTestUser()
	})

	afterAll(async () => {
		if (userContext) {
			await cleanupTestUser(userContext.user.id, userContext.cookie)
		}
	})

	test('GET /users/me (authenticated profile lookup) < 150 ms', async () => {
		const start = performance.now()
		const res = await request(app)
			.get(`${BASE_API_URL}/users/me`)
			.set('Cookie', userContext.cookie || '')
		expect(res.status).toBe(200)
		expect(performance.now() - start).toBeLessThan(150)
	})

	test('GET /users/body-metrics (user body metrics history) < 150 ms', async () => {
		const start = performance.now()
		const res = await request(app)
			.get(`${BASE_API_URL}/users/body-metrics`)
			.set('Cookie', userContext.cookie || '')
		expect(res.status).toBe(200)
		expect(performance.now() - start).toBeLessThan(150)
	})
})
