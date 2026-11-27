import { prisma, safeCall } from '@ate-a-falha/database'
import type { CreateWorkoutLogDTO, Result } from '@ate-a-falha/shared'
import type { IWorkoutLogRepository, WorkoutLogEntity } from '../interfaces/workoutLog.interface.js'

export class WorkoutLogRepository implements IWorkoutLogRepository {
	async findAllByUser(userId: string): Promise<Result<WorkoutLogEntity[]>> {
		return safeCall(
			prisma.workoutLog.findMany({
				where: { userId },
				orderBy: { date: 'desc' },
			})
		)
	}

	async upsert(data: CreateWorkoutLogDTO, userId: string): Promise<Result<WorkoutLogEntity>> {
		return safeCall(
			prisma.workoutLog.upsert({
				where: {
					userId_date: {
						userId,
						date: data.date,
					},
				},
				update: {
					workoutId: data.workoutId ?? null,
				},
				create: {
					userId,
					date: data.date,
					workoutId: data.workoutId ?? null,
				},
			})
		)
	}

	async deleteByUserAndDate(userId: string, date: string): Promise<Result<{ count: number }>> {
		return safeCall(
			prisma.workoutLog.deleteMany({
				where: {
					userId,
					date,
				},
			})
		)
	}
}
