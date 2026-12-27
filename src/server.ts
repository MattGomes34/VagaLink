
import 'dotenv/config'
import { app } from './app.js'

const start = async () => {
  try {
    await app.listen({
      port: Number(process.env.PORT) || 3333,
      host: '0.0.0.0',
    })

    console.log('VagaLink API rodando na porta 3333!')
  } catch (error) {
    app.log.error(error)
    process.exit(1)
  }
}

start()
