import { Router } from 'express'
import { ensureAuthenticated } from '@/middlewares/ensureAuthenticated.js'
import { WorkoutLogRepository } from '../repositories/workoutLog.repository.js'
import { WorkoutLogService } from '../services/workoutLog.service.js'
import { WorkoutLogController } from '../controllers/workoutLog.controller.js'

const workoutLogRouter = Router()
const workoutLogRepository = new WorkoutLogRepository()
const workoutLogService = new WorkoutLogService(workoutLogRepository)
const workoutLogController = new WorkoutLogController(workoutLogService)

workoutLogRouter.use(ensureAuthenticated)

workoutLogRouter.get('/logs', workoutLogController.findAll)
workoutLogRouter.post('/logs', workoutLogController.upsert)
workoutLogRouter.delete('/logs/:date', workoutLogController.deleteByDate)

export { workoutLogRouter }
