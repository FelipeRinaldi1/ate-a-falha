import { Router } from 'express'
import { UserRepository } from '../repositories/user.repository.js'
import { AuthRepository } from '../repositories/auth.repository.js'
import { UserService } from '../services/user.service.js'
import { UserController } from '../controllers/user.controller.js'
import { ensureAuthenticated } from '../../../middlewares/ensureAuthenticated.js'
import { BodyMetricService } from '../services/bodyMetric.service.js'
import { BodyMetricRepository } from '../repositories/bodyMetric.repository.js'
import { UserAccessControlRepository } from '../repositories/accessControl.repository.js'
import { UserAccessControlService } from '../services/userAccessControl.service.js'
import { NotificationRepository } from '../../notification/repositories/notification.repository.js'
import { NotificationService } from '../../notification/services/notification.service.js'
import { DietRepository } from '../../nutrition/repositories/diet.repository.js'

const userRouter = Router()
const userRepo = new UserRepository()
const authRepo = new AuthRepository()
const accessRepo = new UserAccessControlRepository()
const accessService = new UserAccessControlService(accessRepo)
const notificationService = new NotificationService(new NotificationRepository())
const bodyMetricService = new BodyMetricService(
	new BodyMetricRepository(),
	userRepo,
	accessService,
	notificationService,
	new DietRepository()
)
const userService = new UserService(userRepo, authRepo, bodyMetricService)
const userController = new UserController(userService)

// Public
userRouter.post('/register', userController.register)
userRouter.post('/login', userController.login)
userRouter.post('/logout', userController.logout)

// Protected
userRouter.get('/me', ensureAuthenticated, userController.getMe)
userRouter.put('/me', ensureAuthenticated, userController.updateMe)
userRouter.delete('/me', ensureAuthenticated, userController.deleteMe)
userRouter.patch('/me/password', ensureAuthenticated, userController.changePassword)
userRouter.patch('/me/email', ensureAuthenticated, userController.changeEmail)

export { userRouter }
