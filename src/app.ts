
import 'dotenv/config'
import fastify from 'fastify'
import fastifyJwt from '@fastify/jwt'
import { authRoutes } from './routes/auth.js'
import { jobsRoutes } from './routes/jobs.js'
import { applicationsRoutes } from './routes/applications.js'

export const app = fastify({
  logger: true,
})

app.register(fastifyJwt, {
  secret: process.env.JWT_SECRET || 'vagalink-secret-temporario',
})

app.decorate('authenticate', async (request, reply) => {
  try {
    await request.jwtVerify()
  } catch {
    return reply.status(401).send({
      message: 'Não autorizado.',
    })
  }
})

app.register(authRoutes, {
  prefix: '/users',
})

app.register(jobsRoutes, {
  prefix: '/jobs',
})

app.register(applicationsRoutes, {
  prefix: '/applications',
})

app.get('/', async () => ({
  message: 'VagaLink API funcionando',
}))
