
import type { FastifyPluginAsync } from 'fastify'
import { z } from 'zod'
import { prisma } from '../lib/prisma.js'

export const applicationsRoutes: FastifyPluginAsync = async (app) => {
  app.post('/:jobId', {
    preHandler: [app.authenticate],
  }, async (request, reply) => {
    if (request.user.role !== 'CANDIDATE') {
      return reply.status(403).send({
        message: 'Apenas candidatos podem se candidatar.',
      })
    }

    const params = z.object({
      jobId: z.string().uuid(),
    }).safeParse(request.params)

    if (!params.success) {
      return reply.status(400).send({
        message: 'ID da vaga inválido.',
      })
    }

    const job = await prisma.job.findUnique({
      where: {
        id: params.data.jobId,
      },
    })

    if (!job) {
      return reply.status(404).send({
        message: 'Vaga não encontrada.',
      })
    }

    const existingApplication = await prisma.application.findFirst({
      where: {
        candidateId: request.user.sub,
        jobId: job.id,
      },
    })

    if (existingApplication) {
      return reply.status(409).send({
        message: 'Você já se candidatou a esta vaga.',
      })
    }

    const application = await prisma.application.create({
      data: {
        candidateId: request.user.sub,
        jobId: job.id,
      },
    })

    return reply.status(201).send(application)
  })

  app.delete('/:jobId', {
    preHandler: [app.authenticate],
  }, async (request, reply) => {
    if (request.user.role !== 'CANDIDATE') {
      return reply.status(403).send({
        message: 'Apenas candidatos podem cancelar candidaturas.',
      })
    }

    const params = z.object({
      jobId: z.string().uuid(),
    }).safeParse(request.params)

    if (!params.success) {
      return reply.status(400).send({
        message: 'ID da vaga inválido.',
      })
    }

    const result = await prisma.application.deleteMany({
      where: {
        candidateId: request.user.sub,
        jobId: params.data.jobId,
      },
    })

    if (result.count === 0) {
      return reply.status(404).send({
        message: 'Candidatura não encontrada.',
      })
    }

    return reply.send({
      message: 'Candidatura cancelada com sucesso.',
    })
  })
}
