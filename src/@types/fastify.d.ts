
import 'fastify'
import type { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify'

declare module 'fastify' {
  interface FastifyInstance {
    authenticate: (
      request: FastifyRequest,
      reply: FastifyReply,
    ) => Promise<void>
  }
}

declare module '@fastify/jwt' {
  interface FastifyJWT {
    payload: {
      sub: string
      role: 'COMPANY' | 'CANDIDATE'
    }
    user: {
      sub: string
      role: 'COMPANY' | 'CANDIDATE'
    }
  }
}
