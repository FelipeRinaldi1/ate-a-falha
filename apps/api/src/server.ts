import { ENV } from './config/env.js'
import { logger } from './config/logger.js'
import app from './app.js'
import { prisma } from '@ate-a-falha/database'

const PORT = ENV.PORT

async function main() {
	await prisma.$connect()
	try {
		await prisma.$executeRawUnsafe('CREATE EXTENSION IF NOT EXISTS pg_trgm;')
	} catch {}

	const server = app.listen(PORT, () => {
		logger.info(`Server running on port ${PORT}`)
	})

	const shutdown = async (signal: string) => {
		logger.info(`${signal} signal received. Starting graceful shutdown...`)

		server.close(async () => {
			logger.info('HTTP server closed.')
			await prisma.$disconnect()
			logger.info('Database connection closed.')
			process.exit(0)
		})

		setTimeout(() => {
			logger.error('Could not close connections in time, forcefully shutting down')
			process.exit(1)
		}, 9000)
	}

	process.on('SIGTERM', () => shutdown('SIGTERM'))
	process.on('SIGINT', () => shutdown('SIGINT'))
}

main().catch((e: unknown) => {
	logger.error({ err: e }, 'Failed to start server')
	process.exit(1)
})
