import { failure, success, type CreateWorkoutLogDTO, type Result, type authenticatedUser } from '@ate-a-falha/shared'
import type { IWorkoutLogRepository, IWorkoutLogService, WorkoutLogEntity } from '../interfaces/workoutLog.interface.js'

export class WorkoutLogService implements IWorkoutLogService {
	constructor(private readonly workoutLogRepository: IWorkoutLogRepository) {}

	async findAll(authUser: authenticatedUser): Promise<Result<WorkoutLogEntity[]>> {
		return this.workoutLogRepository.findAllByUser(authUser.id)
	}

	async upsert(data: CreateWorkoutLogDTO, authUser: authenticatedUser): Promise<Result<WorkoutLogEntity>> {
		return this.workoutLogRepository.upsert(data, authUser.id)
	}

	async deleteByDate(date: string, authUser: authenticatedUser): Promise<Result<{ deleted: number }>> {
		const result = await this.workoutLogRepository.deleteByUserAndDate(authUser.id, date)
		if (result.isFailure()) return failure(result.error)
		return success({ deleted: result.value.count })
	}
}
