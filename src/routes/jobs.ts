
import type { FastifyPluginAsync } from 'fastify'
import { z } from 'zod'
import { prisma } from '../lib/prisma.js'

export const jobsRoutes: FastifyPluginAsync = async (app) => {
  app.post('/', {
    preHandler: [app.authenticate],
  }, async (request, reply) => {
    if (request.user.role !== 'COMPANY') {
      return reply.status(403).send({
        message: 'Apenas empresas podem publicar vagas.',
      })
    }

    const schema = z.object({
      title: z.string().min(3),
      description: z.string().min(10),
      salary: z.string().optional(),
      location: z.string().min(2),
    })

    const result = schema.safeParse(request.body)

    if (!result.success) {
      return reply.status(400).send({
        message: 'Dados invalidos.',
      })
    }

    const job = await prisma.job.create({
      data: {
        ...result.data,
        companyId: request.user.sub,
      },
    })

    return reply.status(201).send(job)
  })

  app.get('/', async () => {
    return prisma.job.findMany({
      include: {
        company: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    })
  })

  app.get('/:id', async (request, reply) => {
    const params = z.object({
      id: z.string().uuid(),
    }).safeParse(request.params)

    if (!params.success) {
      return reply.status(400).send({
        message: 'ID invalido.',
      })
    }

    const job = await prisma.job.findUnique({
      where: {
        id: params.data.id,
      },
      include: {
        company: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    })

    if (!job) {
      return reply.status(404).send({
        message: 'Vaga nao encontrada.',
      })
    }

    return reply.send(job)
  })

  app.put('/:id', {
    preHandler: [app.authenticate],
  }, async (request, reply) => {
    if (request.user.role !== 'COMPANY') {
      return reply.status(403).send({
        message: 'Apenas empresas podem editar vagas.',
      })
    }

    const params = z.object({
      id: z.string().uuid(),
    }).safeParse(request.params)

    const body = z.object({
      title: z.string().min(3),
      description: z.string().min(10),
      salary: z.string().optional(),
      location: z.string().min(2),
    }).safeParse(request.body)

    if (!params.success || !body.success) {
      return reply.status(400).send({
        message: 'Dados invalidos.',
      })
    }

    const job = await prisma.job.findUnique({
      where: {
        id: params.data.id,
      },
    })

    if (!job) {
      return reply.status(404).send({
        message: 'Vaga nao encontrada.',
      })
    }

    if (job.companyId !== request.user.sub) {
      return reply.status(403).send({
        message: 'Voce nao pode editar esta vaga.',
      })
    }

    const updatedJob = await prisma.job.update({
      where: {
        id: job.id,
      },
      data: body.data,
    })

    return reply.send(updatedJob)
  })

  app.delete('/:id', {
    preHandler: [app.authenticate],
  }, async (request, reply) => {
    if (request.user.role !== 'COMPANY') {
      return reply.status(403).send({
        message: 'Apenas empresas podem excluir vagas.',
      })
    }

    const params = z.object({
      id: z.string().uuid(),
    }).safeParse(request.params)

    if (!params.success) {
      return reply.status(400).send({
        message: 'ID invalido.',
      })
    }

    const job = await prisma.job.findUnique({
      where: {
        id: params.data.id,
      },
    })

    if (!job) {
      return reply.status(404).send({
        message: 'Vaga nao existe',
      })
    }

    if (job.companyId !== request.user.sub) {
      return reply.status(403).send({
        message: 'Falha ao deletar vaga.',
      })
    }

    await prisma.application.deleteMany({
      where: {
        jobId: job.id,
      },
    })

    await prisma.job.delete({
      where: {
        id: job.id,
      },
    })

    return reply.send({
      message: 'Vaga excluida.',
    })
  })
}
