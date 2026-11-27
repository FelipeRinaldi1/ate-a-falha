import type { Request, Response, NextFunction } from 'express'
import { createWorkoutLogSchema, validateData, workoutLogDateSchema } from '@ate-a-falha/shared'
import { HTTP_STATUS } from '@/constants/global/httpCodesConstants.js'
import type { IWorkoutLogService } from '../interfaces/workoutLog.interface.js'

export class WorkoutLogController {
	constructor(private readonly workoutLogService: IWorkoutLogService) {}

	findAll = async (req: Request, res: Response, next: NextFunction) => {
		const result = await this.workoutLogService.findAll(req.user)
		if (result.isFailure()) return next(result.error)
		return res.status(HTTP_STATUS.OK).json(result.value)
	}

	upsert = async (req: Request, res: Response, next: NextFunction) => {
		const validation = validateData(createWorkoutLogSchema, req.body, 'Invalid workout log payload')
		if (validation.isFailure()) return next(validation.error)

		const result = await this.workoutLogService.upsert(validation.value, req.user)
		if (result.isFailure()) return next(result.error)
		return res.status(HTTP_STATUS.CREATED).json(result.value)
	}

	deleteByDate = async (req: Request, res: Response, next: NextFunction) => {
		const validation = validateData(workoutLogDateSchema, req.params.date, 'Invalid date parameter')
		if (validation.isFailure()) return next(validation.error)

		const result = await this.workoutLogService.deleteByDate(validation.value, req.user)
		if (result.isFailure()) return next(result.error)
		return res.status(HTTP_STATUS.OK).json(result.value)
	}
}
