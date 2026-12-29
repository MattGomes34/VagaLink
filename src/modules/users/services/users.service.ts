import bcrypt from 'bcryptjs'
import { PrismaUserRepository } from '../repositories/prisma-user.repository.js'

export class UsersService {
  constructor(
    private userRepository: PrismaUserRepository,
  ) {}

  async register(data: {
    name: string
    email: string
    password: string
    role: 'COMPANY' | 'CANDIDATE'
  }) {
    const existingUser = await this.userRepository.findByEmail(data.email)

    if (existingUser) {
      throw new Error('EMAIL_ALREADY_EXISTS')
    }

    const passwordHash = await bcrypt.hash(data.password, 10)

    return this.userRepository.create({
      name: data.name,
      email: data.email,
      passwordHash,
      role: data.role,
    })
  }

  async login(data: {
    email: string
    password: string
  }) {
    const user = await this.userRepository.findByEmail(data.email)

    if (!user || !(await bcrypt.compare(data.password, user.passwordHash))) {
      throw new Error('INVALID_CREDENTIALS')
    }

    return user
  }
}