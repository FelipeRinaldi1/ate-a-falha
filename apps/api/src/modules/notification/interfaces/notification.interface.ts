import {
	CreateNotificationDTO,
	NotificationSearchDTO,
	NotificationListResponseDTO,
	Result,
	authenticatedUser,
} from '@ate-a-falha/shared'
import { NotificationFull } from '@ate-a-falha/database'

export interface INotificationService {
	create(data: CreateNotificationDTO, authUser: authenticatedUser): Promise<Result<NotificationFull>>
}

export interface INotificationRepository {
	create(data: CreateNotificationDTO, userId: string): Promise<Result<NotificationFull>>
	findById(id: string, userId: string): Promise<Result<NotificationFull>>
	findAll(params: NotificationSearchDTO, userId: string): Promise<Result<NotificationListResponseDTO>>
	getUnreadCount(userId: string): Promise<Result<number>>
	markAsRead(id: string, userId: string): Promise<Result<NotificationFull>>
	markAllAsRead(userId: string): Promise<Result<{ count: number }>>
	delete(id: string, userId: string): Promise<Result<void>>
	deleteAll(userId: string): Promise<Result<{ count: number }>>
	findUserDietMeals(userId: string): Promise<Array<{ name: string; time: string }>>
	findLoggedMealNamesForDate(userId: string, date: Date): Promise<string[]>
	hasDietNotificationSince(userId: string, title: string, since: Date): Promise<boolean>
}
