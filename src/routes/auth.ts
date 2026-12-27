
import type { FastifyPluginAsync } from 'fastify'
import { z } from 'zod'
import bcrypt from 'bcryptjs'
import { prisma } from '../lib/prisma.js'

export const authRoutes: FastifyPluginAsync = async (app) => {
  app.post('/register', async (request, reply) => {
    const schema = z.object({
      name: z.string().min(2),
      email: z.string().email(),
      password: z.string().min(6),
      role: z.enum(['COMPANY', 'CANDIDATE']),
    })

    const result = schema.safeParse(request.body)

    if (!result.success) {
      return reply.status(400).send({
        message: 'Dados invalidos.',
      })
    }

    const { name, email, password, role } = result.data

    const existingUser = await prisma.user.findUnique({
      where: { email },
    })

    if (existingUser) {
      return reply.status(409).send({
        message: 'Email já cadastrado.',
      })
    }

    const passwordHash = await bcrypt.hash(password, 10)

    const user = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
        role,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
      },
    })

    return reply.status(201).send(user)
  })

  app.post('/login', async (request, reply) => {
    const schema = z.object({
      email: z.string().email(),
      password: z.string().min(6),
    })

    const result = schema.safeParse(request.body)

    if (!result.success) {
      return reply.status(400).send({
        message: 'Dados invalidos.',
      })
    }

    const { email, password } = result.data

    const user = await prisma.user.findUnique({
      where: { email },
    })

    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return reply.status(401).send({
        message: 'Email ou senha incorretos.',
      })
    }

    const token = app.jwt.sign({
      sub: user.id,
      role: user.role,
    })

    return reply.send({ token })
  })
}
