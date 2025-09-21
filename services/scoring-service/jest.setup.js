// Mock external dependencies
jest.mock('mongoose', () => ({
  connect: jest.fn(),
  model: jest.fn(() => ({
    find: jest.fn(),
  })),
  Schema: jest.fn(),
}))

jest.mock('amqplib', () => ({
  connect: jest.fn(() => Promise.resolve({
    createChannel: jest.fn(() => Promise.resolve({
      assertExchange: jest.fn(),
      assertQueue: jest.fn(),
      bindQueue: jest.fn(),
      consume: jest.fn(),
      ack: jest.fn(),
    })),
  })),
}))

// Mock environment variables
process.env.MONGO_URL = 'mongodb://localhost:27017/test'
process.env.RABBIT_URL = 'amqp://localhost:5672'
