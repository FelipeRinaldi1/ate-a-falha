import { setupTestUser, cleanupTestUser } from '../../../../tests/auth.helper.js'
import { overrideBodyMetricMock, updateBodyMetricMocK } from '../mocks/bodyMetrics.mock.js'
import { setupTestBodyMetric } from '../helpers/bodyMetric.helper.js'
import { describe, test, beforeEach, afterEach, expect } from 'vitest'
import request from 'supertest'
import { BASE_API_URL } from '@/constants/global/baseURL.js'
import app from '../../../../app.js'
import { BodyMetricDTO } from '@ate-a-falha/shared'
import { prisma } from '@ate-a-falha/database'

describe('Body Metric Tests', () => {
	let userContext: Awaited<ReturnType<typeof setupTestUser>>
	let bodyMetricContext: Awaited<ReturnType<typeof setupTestBodyMetric>>

	beforeEach(async () => {
		userContext = await setupTestUser()
		bodyMetricContext = await setupTestBodyMetric(userContext.cookie || '')
	})
	afterEach(async () => {
		if (userContext) {
			await cleanupTestUser(userContext.user.id, userContext.cookie)
		}
	})

	describe('POST /body-metrics', () => {
		test('Should create a body metric', async () => {
			const result = await request(app)
				.post(`${BASE_API_URL}/users/body-metrics`)
				.set('Cookie', userContext.cookie || '')
				.send(overrideBodyMetricMock())

			expect(result.status).toBe(201)
		})

		test('Should calculate and save precise BMI, BMR, and TDEE based on user profile', async () => {
			const result = await request(app)
				.post(`${BASE_API_URL}/users/body-metrics`)
				.set('Cookie', userContext.cookie || '')
				.send({
					weight: 80,
					height: 180,
					activityLevel: 1,
					bodyFat: 15,
					muscleRate: 40,
				})

			expect(result.status).toBe(201)
			expect(result.body.bmi).toBe(24.7)
			expect(result.body.bmr).toBe(1800)
			// FAO level 1 (1.85): 1800 * 1.85 = 3330
			expect(result.body.tdee).toBe(3330)
		})

		test('Should automatically recalculate diet macronutrients and calories from g/kg when registering a new weight', async () => {
			const diet = await prisma.diet.create({
				data: {
					userId: userContext.user.id,
					name: 'Dieta g/kg Auto',
					dailyKcalGoal: 2640,
					dailyProteinGoal: 160,
					dailyCarbGoal: 320,
					dailyFatGoal: 80,
					dailyFiberGoal: 30,
					dailyWaterGoal: 3000,
					dailyWater: 0,
					proteinPerKg: 2.0,
					carbPerKg: 4.0,
					fatPerKg: 1.0,
				},
			})

			const result = await request(app)
				.post(`${BASE_API_URL}/users/body-metrics`)
				.set('Cookie', userContext.cookie || '')
				.send({
					weight: 90,
					height: 180,
					activityLevel: 2,
				})

			expect(result.status).toBe(201)

			const updatedDiet = await prisma.diet.findUnique({ where: { id: diet.id } })
			// 90 kg: 2.0*90=180g P, 4.0*90=360g C, 1.0*90=90g F -> 180*4 + 360*4 + 90*9 = 2970 kcal
			expect(updatedDiet?.dailyProteinGoal).toBe(180)
			expect(updatedDiet?.dailyCarbGoal).toBe(360)
			expect(updatedDiet?.dailyFatGoal).toBe(90)
			expect(updatedDiet?.dailyKcalGoal).toBe(2970)
		})
		test('Should not create a BodyMetric with invalid data', async () => {
			const invalidData = {
				weight: -50,
				height: -20,
				activityLevel: -7,
				bodyFat: -3000,
				muscleRate: -5000,
			}
			const data = overrideBodyMetricMock({ ...invalidData })

			const result = await request(app)
				.post(`${BASE_API_URL}/users/body-metrics`)
				.set('Cookie', userContext.cookie || '')
				.send(overrideBodyMetricMock(data))

			expect(result.status).toBe(400)
		})
	})

	describe('GET /body-metrics/:id', () => {
		test('Should get a body metric by ID', async () => {
			const result = await request(app)
				.get(`${BASE_API_URL}/users/body-metrics/${bodyMetricContext.id}`)
				.set('Cookie', userContext.cookie || '')
				.send()

			expect(result.status).toBe(200)
		})
		test('Should not get a body metric by a Invalid ID', async () => {
			const id = 'InvalidID'
			const result = await request(app)
				.get(`${BASE_API_URL}/users/body-metrics/${id}`)
				.set('Cookie', userContext.cookie || '')
				.send()

			expect(result.status).toBe(400)
		})
	})

	describe('GET /body-metrics', () => {
		test('Should return a valid array with the correct amount of metrics', async () => {
			await request(app)
				.post(`${BASE_API_URL}/users/body-metrics`)
				.set('Cookie', userContext.cookie || '')
				.send(overrideBodyMetricMock())

			await request(app)
				.post(`${BASE_API_URL}/users/body-metrics`)
				.set('Cookie', userContext.cookie || '')
				.send(overrideBodyMetricMock())

			const result = await request(app)
				.get(`${BASE_API_URL}/users/body-metrics`)
				.set('Cookie', userContext.cookie || '')
				.send()

			expect(result.status).toBe(200)
			expect(Array.isArray(result.body)).toBe(true)
			expect(result.body.length).toBeGreaterThanOrEqual(2)
		})

		test('Should contain the specific created metrics with correct IDs and user ownership', async () => {
			const bodyMetric1 = await request(app)
				.post(`${BASE_API_URL}/users/body-metrics`)
				.set('Cookie', userContext.cookie || '')
				.send(overrideBodyMetricMock())

			const bodyMetric2 = await request(app)
				.post(`${BASE_API_URL}/users/body-metrics`)
				.set('Cookie', userContext.cookie || '')
				.send(overrideBodyMetricMock())

			const result = await request(app)
				.get(`${BASE_API_URL}/users/body-metrics`)
				.set('Cookie', userContext.cookie || '')
				.send()

			const bodyMetric1Data = bodyMetric1.body
			const bodyMetric2Data = bodyMetric2.body
			const resultData: BodyMetricDTO[] = result.body

			expect(resultData).toEqual(
				expect.arrayContaining([
					expect.objectContaining({
						id: bodyMetric1Data.id,
						userId: bodyMetric1Data.userId,
					}),
					expect.objectContaining({
						id: bodyMetric2Data.id,
						userId: bodyMetric2Data.userId,
					}),
				])
			)
		})

		test('Should return an empty array if the user has no body metrics registered', async () => {
			const cleanUser = await setupTestUser()

			const result = await request(app)
				.get(`${BASE_API_URL}/users/body-metrics`)
				.set('Cookie', cleanUser.cookie || '')
				.send()

			expect(result.status).toBe(200)
			expect(Array.isArray(result.body)).toBe(true)
			expect(result.body).toHaveLength(0)

			await cleanupTestUser(cleanUser.user.id, cleanUser.cookie)
		})
	})

	describe('PATCH /body-metrics/:id', () => {
		test('Should update body-metric data', async () => {
			const result = await request(app)
				.patch(`${BASE_API_URL}/users/body-metrics/${bodyMetricContext.id}`)
				.set('Cookie', userContext.cookie || '')
				.send(updateBodyMetricMocK)

			expect(result.status).toBe(200)
		})

		test('Should recalculate precise BMI, BMR, and TDEE when values are updated', async () => {
			const result = await request(app)
				.patch(`${BASE_API_URL}/users/body-metrics/${bodyMetricContext.id}`)
				.set('Cookie', userContext.cookie || '')
				.send({
					weight: 90,
					height: 185,
					activityLevel: 2,
				})

			expect(result.status).toBe(200)
			expect(result.body.bmi).toBe(26.3)
			expect(result.body.bmr).toBe(1931)
			// FAO level 2 (2.20): 1931 * 2.20 = 4248.2 -> 4248
			expect(result.body.tdee).toBe(4248)
		})
	})

	describe('DELETE /body-metrics/:id', () => {
		test('Should delete body-metric data', async () => {
			const result = await request(app)
				.delete(`${BASE_API_URL}/users/body-metrics/${bodyMetricContext.id}`)
				.set('Cookie', userContext.cookie || '')
				.send()

			expect(result.status).toBe(200)
		})
	})

	describe('Access control (cross-user 403 & ADMIN access)', () => {
		test('Should forbid another standard user from viewing, updating, or deleting a body metric', async () => {
			const otherUser = await setupTestUser()

			const getRes = await request(app)
				.get(`${BASE_API_URL}/users/body-metrics/${bodyMetricContext.id}`)
				.set('Cookie', otherUser.cookie || '')
				.send()
			expect(getRes.status).toBe(403)

			const patchRes = await request(app)
				.patch(`${BASE_API_URL}/users/body-metrics/${bodyMetricContext.id}`)
				.set('Cookie', otherUser.cookie || '')
				.send({ weight: 99 })
			expect(patchRes.status).toBe(403)

			const delRes = await request(app)
				.delete(`${BASE_API_URL}/users/body-metrics/${bodyMetricContext.id}`)
				.set('Cookie', otherUser.cookie || '')
				.send()
			expect(delRes.status).toBe(403)

			await cleanupTestUser(otherUser.user.id, otherUser.cookie)
		})

		test("Should allow ADMIN user to read, update, and delete another user's body metric", async () => {
			const adminUser = await setupTestUser()
			await prisma.user.update({
				where: { id: adminUser.user.id },
				data: { role: 'ADMIN' },
			})

			const getRes = await request(app)
				.get(`${BASE_API_URL}/users/body-metrics/${bodyMetricContext.id}`)
				.set('Cookie', adminUser.cookie || '')
				.send()
			expect(getRes.status).toBe(200)
			expect(getRes.body.id).toBe(bodyMetricContext.id)

			const patchRes = await request(app)
				.patch(`${BASE_API_URL}/users/body-metrics/${bodyMetricContext.id}`)
				.set('Cookie', adminUser.cookie || '')
				.send({ weight: 82 })
			expect(patchRes.status).toBe(200)
			expect(patchRes.body.weight).toBe(82)

			const delRes = await request(app)
				.delete(`${BASE_API_URL}/users/body-metrics/${bodyMetricContext.id}`)
				.set('Cookie', adminUser.cookie || '')
				.send()
			expect(delRes.status).toBe(200)

			await cleanupTestUser(adminUser.user.id, adminUser.cookie)
		})
	})
})
