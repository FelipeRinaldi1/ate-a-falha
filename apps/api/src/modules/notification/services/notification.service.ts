import {
	type CreateNotificationDTO,
	type NotificationSearchDTO,
	type NotificationListResponseDTO,
	type Result,
	success,
	failure,
	type authenticatedUser,
} from '@ate-a-falha/shared'
import { prisma, type NotificationFull } from '@ate-a-falha/database'
import type { INotificationRepository, INotificationService } from '../interfaces/notification.interface.js'
import { logger } from '../../../config/logger.js'

export class NotificationService implements INotificationService {
	constructor(private readonly notificationRepository: INotificationRepository) {}

	private async syncDueMealReminders(authUser: authenticatedUser): Promise<void> {
		try {
			const diet = await prisma.diet.findFirst({
				where: { userId: authUser.id },
				include: { meals: true },
				orderBy: { createdAt: 'asc' },
			})
			if (!diet || diet.meals.length === 0) return

			const now = new Date()
			const currentHHMM = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
			const startOfDay = new Date(now)
			startOfDay.setHours(0, 0, 0, 0)
			const todayDate = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()))

			const todayDietLog = await prisma.dietLog.findUnique({
				where: {
					userId_date: {
						userId: authUser.id,
						date: todayDate,
					},
				},
				include: { meals: true },
			})
			const loggedMealNames = new Set((todayDietLog?.meals || []).map((m) => m.name.trim().toLowerCase()))

			for (const meal of diet.meals) {
				if (!/^\d{2}:\d{2}$/.test(meal.time)) continue
				if (meal.time > currentHHMM) continue
				if (loggedMealNames.has(meal.name.trim().toLowerCase())) continue

				const title = `Hora da refeição: ${meal.name}`
				const existing = await prisma.notification.findFirst({
					where: {
						userId: authUser.id,
						type: 'DIET',
						title,
						createdAt: { gte: startOfDay },
					},
				})
				if (existing) continue

				await this.notificationRepository.create(
					{
						title,
						message: `Está no horário planejado (${meal.time}) da refeição "${meal.name}". Lembre-se de registrá-la no seu diário.`,
						type: 'DIET',
						link: '/nutrition',
					},
					authUser.id
				)
			}
		} catch (err) {
			logger.warn({ err, userId: authUser.id }, 'Failed to sync due meal reminders')
		}
	}

	async create(data: CreateNotificationDTO, authUser: authenticatedUser): Promise<Result<NotificationFull>> {
		const targetUserId = authUser.role === 'ADMIN' && data.userId ? data.userId : authUser.id
		const result = await this.notificationRepository.create(data, targetUserId)
		return result
	}

	async findById(id: string, authUser: authenticatedUser): Promise<Result<NotificationFull>> {
		const result = await this.notificationRepository.findById(id, authUser.id)
		return result
	}

	async findAll(
		params: NotificationSearchDTO,
		authUser: authenticatedUser
	): Promise<Result<NotificationListResponseDTO>> {
		await this.syncDueMealReminders(authUser)
		const result = await this.notificationRepository.findAll(params, authUser.id)
		return result
	}

	async getUnreadCount(authUser: authenticatedUser): Promise<Result<{ unreadCount: number }>> {
		await this.syncDueMealReminders(authUser)
		const result = await this.notificationRepository.getUnreadCount(authUser.id)
		if (result.isFailure()) {
			return failure(result.error)
		}
		return success({ unreadCount: result.value })
	}

	async markAsRead(id: string, authUser: authenticatedUser): Promise<Result<NotificationFull>> {
		const result = await this.notificationRepository.markAsRead(id, authUser.id)
		return result
	}

	async markAllAsRead(authUser: authenticatedUser): Promise<Result<{ count: number }>> {
		const result = await this.notificationRepository.markAllAsRead(authUser.id)
		return result
	}

	async delete(id: string, authUser: authenticatedUser): Promise<Result<void>> {
		const result = await this.notificationRepository.delete(id, authUser.id)
		return result
	}

	async deleteAll(authUser: authenticatedUser): Promise<Result<{ count: number }>> {
		const result = await this.notificationRepository.deleteAll(authUser.id)
		return result
	}
}
