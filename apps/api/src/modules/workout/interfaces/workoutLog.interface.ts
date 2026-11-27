import type { CreateWorkoutLogDTO, Result, authenticatedUser } from '@ate-a-falha/shared'
import type { Prisma } from '@ate-a-falha/database'

export type WorkoutLogEntity = Prisma.WorkoutLogGetPayload<object>

export interface IWorkoutLogRepository {
	findAllByUser(userId: string): Promise<Result<WorkoutLogEntity[]>>
	upsert(data: CreateWorkoutLogDTO, userId: string): Promise<Result<WorkoutLogEntity>>
	deleteByUserAndDate(userId: string, date: string): Promise<Result<{ count: number }>>
}

export interface IWorkoutLogService {
	findAll(authUser: authenticatedUser): Promise<Result<WorkoutLogEntity[]>>
	upsert(data: CreateWorkoutLogDTO, authUser: authenticatedUser): Promise<Result<WorkoutLogEntity>>
	deleteByDate(date: string, authUser: authenticatedUser): Promise<Result<{ deleted: number }>>
}
