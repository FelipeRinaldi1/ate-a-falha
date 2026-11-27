import {
	type authenticatedUser,
	type CreateFoodInMealDTO,
	type UpdateFoodInMealDTO,
	type CreateFoodLogDTO,
	type UpdateFoodLogDTO,
	failure,
	Result,
	NutritionLogic,
} from '@ate-a-falha/shared'
import { prisma, type FoodInMealFull, type FoodLogFull } from '@ate-a-falha/database'

import type { IFoodInMealRepository, IFoodLogRepository } from '../interfaces/foodInMeal.interface.js'
import { NutritionAccessControlService } from './nutritionAccessControl.service.js'
import type { INotificationService } from '../../notification/interfaces/notification.interface.js'
import { logger } from '../../../config/logger.js'

export class FoodInMealService {
	constructor(
		private readonly foodInMealRepo: IFoodInMealRepository & IFoodLogRepository,
		private readonly accessControl: NutritionAccessControlService,
		private readonly notificationService?: INotificationService
	) {}

	private async checkCalorieGoalReached(mealLogId: string, authUser: authenticatedUser): Promise<void> {
		if (!this.notificationService) return

		try {
			const mealLog = await prisma.mealLog.findUnique({
				where: { id: mealLogId },
				include: {
					dietLog: {
						include: {
							meals: {
								include: {
									foods: { include: { food: true } },
								},
							},
						},
					},
				},
			})
			if (!mealLog?.dietLog) return

			const diet = await prisma.diet.findFirst({
				where: { userId: authUser.id },
				orderBy: { createdAt: 'asc' },
			})
			if (!diet || diet.dailyKcalGoal <= 0) return

			const totals = NutritionLogic.calculateDietMacros(mealLog.dietLog.meals)
			if (totals.calories < diet.dailyKcalGoal) return

			const startOfDay = new Date()
			startOfDay.setHours(0, 0, 0, 0)

			const existing = await prisma.notification.findFirst({
				where: {
					userId: authUser.id,
					type: 'DIET',
					title: 'Meta Calórica Atingida',
					createdAt: { gte: startOfDay },
				},
			})
			if (existing) return

			const notifResult = await this.notificationService.create(
				{
					title: 'Meta Calórica Atingida',
					message: `Parabéns! Você atingiu sua meta diária de ${diet.dailyKcalGoal} kcal hoje.`,
					type: 'DIET',
					link: '/nutrition',
				},
				authUser
			)
			if (notifResult.isFailure()) {
				logger.warn({ err: notifResult.error, userId: authUser.id }, 'Failed to create calorie goal notification')
			}
		} catch (err) {
			logger.warn({ err, userId: authUser.id }, 'Error checking calorie goal notification')
		}
	}

	async create(
		mealId: string,
		foodId: string,
		data: CreateFoodInMealDTO,
		authUser: authenticatedUser
	): Promise<Result<FoodInMealFull>> {
		const validation = await Promise.all([
			this.accessControl.canAccessMeal(mealId, authUser),
			this.accessControl.canAccessFood(foodId, authUser),
		])

		const access = Result.combine(validation)

		if (access.isFailure()) return failure(access.error)

		const result = await this.foodInMealRepo.create(mealId, foodId, data, authUser.id)

		if (result.isFailure()) return failure(result.error)

		return result
	}

	async update(id: string, data: UpdateFoodInMealDTO, authUser: authenticatedUser): Promise<Result<FoodInMealFull>> {
		const checks: Promise<Result<boolean>>[] = [this.accessControl.canAccessFoodInMeal(id, authUser)]
		if (data.foodId) {
			checks.push(this.accessControl.canAccessFood(data.foodId, authUser))
		}
		const access = Result.combine(await Promise.all(checks))
		if (access.isFailure()) return failure(access.error)

		return await this.foodInMealRepo.update(id, data, authUser.id)
	}

	async delete(id: string, authUser: authenticatedUser): Promise<Result<void>> {
		const access = await this.accessControl.canAccessFoodInMeal(id, authUser)
		if (access.isFailure()) return failure(access.error)

		return await this.foodInMealRepo.delete(id, authUser.id)
	}

	async findAll(mealId: string, authUser: authenticatedUser): Promise<Result<FoodInMealFull[]>> {
		const access = await this.accessControl.canAccessMeal(mealId, authUser)
		if (access.isFailure()) return failure(access.error)

		return await this.foodInMealRepo.findAll(mealId, authUser.id)
	}

	async findById(id: string, authUser: authenticatedUser): Promise<Result<FoodInMealFull>> {
		const access = await this.accessControl.canAccessFoodInMeal(id, authUser)
		if (access.isFailure()) return failure(access.error)

		return await this.foodInMealRepo.findById(id, authUser.id)
	}

	// FoodLog
	async createLog(
		mealLogId: string,
		foodId: string,
		data: CreateFoodLogDTO,
		authUser: authenticatedUser
	): Promise<Result<FoodLogFull>> {
		const validation = await Promise.all([
			this.accessControl.canAccessMealLog(mealLogId, authUser),
			this.accessControl.canAccessFood(foodId, authUser),
		])

		const access = Result.combine(validation)

		if (access.isFailure()) return failure(access.error)

		const result = await this.foodInMealRepo.createLog(mealLogId, foodId, data, authUser.id)

		if (result.isFailure()) return failure(result.error)

		await this.checkCalorieGoalReached(mealLogId, authUser)

		return result
	}

	async updateLog(id: string, data: UpdateFoodLogDTO, authUser: authenticatedUser): Promise<Result<FoodLogFull>> {
		const checks: Promise<Result<boolean>>[] = [this.accessControl.canAccessFoodLog(id, authUser)]
		if (data.foodId) {
			checks.push(this.accessControl.canAccessFood(data.foodId, authUser))
		}
		const access = Result.combine(await Promise.all(checks))
		if (access.isFailure()) return failure(access.error)

		const result = await this.foodInMealRepo.updateLog(id, data, authUser.id)
		if (result.isSuccess()) {
			await this.checkCalorieGoalReached(result.value.mealLogId, authUser)
		}
		return result
	}

	async deleteLog(id: string, authUser: authenticatedUser): Promise<Result<void>> {
		const access = await this.accessControl.canAccessFoodLog(id, authUser)
		if (access.isFailure()) return failure(access.error)

		return await this.foodInMealRepo.deleteLog(id, authUser.id)
	}

	async findAllLogs(mealLogId: string, authUser: authenticatedUser): Promise<Result<FoodLogFull[]>> {
		const access = await this.accessControl.canAccessMealLog(mealLogId, authUser)
		if (access.isFailure()) return failure(access.error)

		return await this.foodInMealRepo.findAllLogs(mealLogId, authUser.id)
	}

	async findLogById(id: string, authUser: authenticatedUser): Promise<Result<FoodLogFull>> {
		const access = await this.accessControl.canAccessFoodLog(id, authUser)
		if (access.isFailure()) return failure(access.error)

		return await this.foodInMealRepo.findLogById(id, authUser.id)
	}
}
