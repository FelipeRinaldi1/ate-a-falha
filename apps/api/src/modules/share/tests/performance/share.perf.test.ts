import { describe, test, beforeAll, expect } from 'vitest'
import request from 'supertest'
import app from '../../../../app.js'
import { BASE_API_URL } from '@/constants/global/baseURL.js'

describe('Share Module — Performance & Latency Tests (RNF02)', () => {
	beforeAll(async () => {
		// Warm up Express/Prisma connection pool before measuring query latency
		await request(app).get(`${BASE_API_URL}/share/lookup/T-000000`)
	})

	test('GET /share/lookup/:code (short code lookup) < 150 ms', async () => {
		const start = performance.now()
		const res = await request(app).get(`${BASE_API_URL}/share/lookup/T-000000`)
		expect([200, 404]).toContain(res.status)
		expect(performance.now() - start).toBeLessThan(150)
	})
})
