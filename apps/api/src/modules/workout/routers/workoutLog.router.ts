import { Router, type Request, type Response, type NextFunction } from 'express'
import { z } from 'zod'
import { prisma, safeCall } from '@ate-a-falha/database'
import { validateData } from '@ate-a-falha/shared'
import { ensureAuthenticated } from '@/middlewares/ensureAuthenticated.js'
import { HTTP_STATUS } from '@/constants/global/httpCodesConstants.js'

const dateRegex = /^\d{4}-\d{2}-\d{2}$/

const createWorkoutLogSchema = z.object({
	date: z.string().regex(dateRegex, 'Date must be in YYYY-MM-DD format'),
	workoutId: z.uuid().nullable().optional(),
})

const dateParamSchema = z.string().regex(dateRegex, 'Date must be in YYYY-MM-DD format')

const workoutLogRouter = Router()
workoutLogRouter.use(ensureAuthenticated)

workoutLogRouter.get('/logs', async (req: Request, res: Response, next: NextFunction) => {
	const result = await safeCall(
		prisma.workoutLog.findMany({
			where: { userId: req.user.id },
			orderBy: { date: 'desc' },
		})
	)
	if (result.isFailure()) return next(result.error)
	return res.status(HTTP_STATUS.OK).json(result.value)
})

workoutLogRouter.post('/logs', async (req: Request, res: Response, next: NextFunction) => {
	const validation = validateData(createWorkoutLogSchema, req.body, 'Invalid workout log payload')
	if (validation.isFailure()) return next(validation.error)

	const { date, workoutId } = validation.value

	const result = await safeCall(
		prisma.workoutLog.upsert({
			where: {
				userId_date: {
					userId: req.user.id,
					date,
				},
			},
			update: {
				workoutId: workoutId ?? null,
			},
			create: {
				userId: req.user.id,
				date,
				workoutId: workoutId ?? null,
			},
		})
	)
	if (result.isFailure()) return next(result.error)
	return res.status(HTTP_STATUS.CREATED).json(result.value)
})

workoutLogRouter.delete('/logs/:date', async (req: Request, res: Response, next: NextFunction) => {
	const validation = validateData(dateParamSchema, req.params.date, 'Invalid date parameter')
	if (validation.isFailure()) return next(validation.error)

	const result = await safeCall(
		prisma.workoutLog.deleteMany({
			where: {
				userId: req.user.id,
				date: validation.value,
			},
		})
	)
	if (result.isFailure()) return next(result.error)
	return res.status(HTTP_STATUS.OK).json({ deleted: result.value.count })
})

export { workoutLogRouter }
