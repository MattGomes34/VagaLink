import { prisma } from '../../../lib/prisma.js'

export class PrismaUserRepository {
  findByEmail(email: string) {
    return prisma.user.findUnique({
      where: { email },
    })
  }

  create(data: {
    name: string
    email: string
    passwordHash: string
    role: 'COMPANY' | 'CANDIDATE'
  }) {
    return prisma.user.create({
      data,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
      },
    })
  }
}