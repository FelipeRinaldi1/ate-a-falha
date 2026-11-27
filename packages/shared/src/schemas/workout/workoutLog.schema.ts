import { z } from 'zod'

const dateRegex = /^\d{4}-\d{2}-\d{2}$/

export const workoutLogDateSchema = z.string().regex(dateRegex, 'Date must be in YYYY-MM-DD format')

export const createWorkoutLogSchema = z.object({
	date: workoutLogDateSchema,
	workoutId: z.uuid().nullable().optional(),
})

export type CreateWorkoutLogDTO = z.infer<typeof createWorkoutLogSchema>
