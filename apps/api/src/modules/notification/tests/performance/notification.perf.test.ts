import { describe, test, beforeAll, afterAll, expect } from 'vitest'
import request from 'supertest'
import app from '../../../../app.js'
import { BASE_API_URL } from '@/constants/global/baseURL.js'
import { setupTestUser, cleanupTestUser } from '../../../../tests/auth.helper.js'

describe('Notification Module — Performance & Latency Tests (RNF02)', () => {
	let userContext: Awaited<ReturnType<typeof setupTestUser>>

	beforeAll(async () => {
		userContext = await setupTestUser()
	})

	afterAll(async () => {
		if (userContext) {
			await cleanupTestUser(userContext.user.id, userContext.cookie)
		}
	})

	test('GET /notifications/unread-count (composite index [userId, read]) < 150 ms', async () => {
		const start = performance.now()
		const res = await request(app)
			.get(`${BASE_API_URL}/notifications/unread-count`)
			.set('Cookie', userContext.cookie || '')
		expect(res.status).toBe(200)
		expect(performance.now() - start).toBeLessThan(150)
	})

	test('GET /notifications (composite index [userId, createdAt]) < 150 ms', async () => {
		const start = performance.now()
		const res = await request(app)
			.get(`${BASE_API_URL}/notifications`)
			.set('Cookie', userContext.cookie || '')
		expect(res.status).toBe(200)
		expect(performance.now() - start).toBeLessThan(150)
	})
})
