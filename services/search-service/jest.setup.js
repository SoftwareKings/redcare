// Mock external dependencies
jest.mock('mongoose', () => ({
  connect: jest.fn(),
  model: jest.fn(() => ({
    bulkWrite: jest.fn(),
  })),
  Schema: jest.fn(),
}))

jest.mock('ioredis', () => {
  return jest.fn().mockImplementation(() => ({
    get: jest.fn(),
    set: jest.fn(),
  }))
})

jest.mock('amqplib', () => ({
  connect: jest.fn(() => Promise.resolve({
    createChannel: jest.fn(() => Promise.resolve({
      assertExchange: jest.fn(),
      publish: jest.fn(),
    })),
  })),
}))

jest.mock('uuid', () => ({
  v4: jest.fn(() => 'test-uuid-123'),
}))

// Mock environment variables
process.env.MONGO_URL = 'mongodb://localhost:27017/test'
process.env.RABBIT_URL = 'amqp://localhost:5672'
process.env.REDIS_URL = 'redis://localhost:6379'
process.env.GITHUB_TOKEN = 'test-token'
