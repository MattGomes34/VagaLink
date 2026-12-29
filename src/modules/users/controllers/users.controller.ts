import type { FastifyReply, FastifyRequest } from 'fastify'
import { loginSchema, registerSchema } from '../schemas/user.schema.js'
import { UsersService } from '../services/users.service.js'
import { PrismaUserRepository } from '../repositories/prisma-user.repository.js'

const usersService = new UsersService(new PrismaUserRepository())

export class UsersController {
  async register(request: FastifyRequest, reply: FastifyReply) {
    const result = registerSchema.safeParse(request.body)

    if (!result.success) {
      return reply.status(400).send({
        message: 'Dados inválidos.',
      })
    }

    try {
      const user = await usersService.register(result.data)

      return reply.status(201).send(user)
    } catch (error) {
      if (error instanceof Error && error.message === 'EMAIL_ALREADY_EXISTS') {
        return reply.status(409).send({
          message: 'Email já cadastrado.',
        })
      }

      throw error
    }
  }

  async login(request: FastifyRequest, reply: FastifyReply) {
    const result = loginSchema.safeParse(request.body)

    if (!result.success) {
      return reply.status(400).send({
        message: 'Dados inválidos.',
      })
    }

    try {
      const user = await usersService.login(result.data)

      const token = request.server.jwt.sign({
        sub: user.id,
        role: user.role,
      })

      return reply.send({ token })
    } catch (error) {
      if (error instanceof Error && error.message === 'INVALID_CREDENTIALS') {
        return reply.status(401).send({
          message: 'Email ou senha incorretos.',
        })
      }

      throw error
    }
  }
}