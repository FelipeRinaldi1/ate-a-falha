import { describe, test, beforeEach, afterEach, expect } from 'vitest'
import request from 'supertest'
import app from '../../../../app.js'
import { BASE_API_URL } from '@/constants/global/baseURL.js'
import { setupTestUser, cleanupTestUser } from '../../../../tests/auth.helper.js'

describe('Workout Log Integration Tests (Cross-Device Calendar Sync)', () => {
	let userContext: Awaited<ReturnType<typeof setupTestUser>>

	beforeEach(async () => {
		userContext = await setupTestUser()
	})

	afterEach(async () => {
		if (userContext) {
			await cleanupTestUser(userContext.user.id, userContext.cookie)
		}
	})

	test('Should persist a completed workout day in PostgreSQL and retrieve it via GET /workout/logs', async () => {
		const date = '2026-11-25'
		const postRes = await request(app)
			.post(`${BASE_API_URL}/workout/logs`)
			.set('Cookie', userContext.cookie || '')
			.send({ date })

		expect(postRes.status).toBe(201)
		expect(postRes.body.date).toBe(date)
		expect(postRes.body.userId).toBe(userContext.user.id)

		const getRes = await request(app)
			.get(`${BASE_API_URL}/workout/logs`)
			.set('Cookie', userContext.cookie || '')

		expect(getRes.status).toBe(200)
		expect(getRes.body).toHaveLength(1)
		expect(getRes.body[0].date).toBe(date)
	})

	test('Should be idempotent on repeated POST for the same date and remove on DELETE /workout/logs/:date', async () => {
		const date = '2026-11-25'
		await request(app)
			.post(`${BASE_API_URL}/workout/logs`)
			.set('Cookie', userContext.cookie || '')
			.send({ date })

		const secondPost = await request(app)
			.post(`${BASE_API_URL}/workout/logs`)
			.set('Cookie', userContext.cookie || '')
			.send({ date })
		expect(secondPost.status).toBe(201)

		const delRes = await request(app)
			.delete(`${BASE_API_URL}/workout/logs/${date}`)
			.set('Cookie', userContext.cookie || '')
		expect(delRes.status).toBe(200)
		expect(delRes.body.deleted).toBe(1)

		const getRes = await request(app)
			.get(`${BASE_API_URL}/workout/logs`)
			.set('Cookie', userContext.cookie || '')
		expect(getRes.body).toHaveLength(0)
	})

	test('Should isolate workout logs per authenticated user and reject invalid dates with 400', async () => {
		const otherUser = await setupTestUser()
		await request(app)
			.post(`${BASE_API_URL}/workout/logs`)
			.set('Cookie', userContext.cookie || '')
			.send({ date: '2026-11-25' })

		const otherGet = await request(app)
			.get(`${BASE_API_URL}/workout/logs`)
			.set('Cookie', otherUser.cookie || '')
		expect(otherGet.status).toBe(200)
		expect(otherGet.body).toHaveLength(0)

		const invalidRes = await request(app)
			.post(`${BASE_API_URL}/workout/logs`)
			.set('Cookie', userContext.cookie || '')
			.send({ date: '25-11-2026' })
		expect(invalidRes.status).toBe(400)

		await cleanupTestUser(otherUser.user.id, otherUser.cookie)
	})
})
