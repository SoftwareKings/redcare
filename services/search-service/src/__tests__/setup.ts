// Test setup for search-service
import mongoose from 'mongoose';

// Mock environment variables
process.env.MONGO_URL = 'mongodb://localhost:27017/test-repos';
process.env.RABBIT_URL = 'amqp://localhost:5672';
process.env.REDIS_URL = 'redis://localhost:6379';
process.env.GITHUB_TOKEN = 'test-token';

// Mock external dependencies
jest.mock('@app/common', () => ({
  computePopularity: jest.fn((repo: any) => repo.stargazers_count * 0.1),
  createMQ: jest.fn(() => Promise.resolve({ ch: { assertExchange: jest.fn(), assertFanout: jest.fn() } })),
  assertFanout: jest.fn(),
  publishJSON: jest.fn(),
}));

// Note: cache and github functions are tested directly in their respective test files

// Mock mongoose connection
jest.mock('mongoose', () => ({
  ...jest.requireActual('mongoose'),
  connect: jest.fn().mockResolvedValue({}),
  connection: {
    readyState: 0,
    db: {
      dropDatabase: jest.fn().mockResolvedValue({}),
    },
    close: jest.fn().mockResolvedValue({}),
  },
  model: jest.fn().mockReturnValue({
    find: jest.fn().mockReturnValue({
      limit: jest.fn().mockReturnValue([]),
    }),
  }),
}));

// Global test setup
beforeAll(async () => {
  // Mock database connection - no actual connection needed
  console.log('Mock database setup complete');
});

afterAll(async () => {
  // Mock cleanup - no actual cleanup needed
  console.log('Mock database cleanup complete');
});

beforeEach(() => {
  // Clear all mocks before each test
  jest.clearAllMocks();
});

// This file is for setup only, not tests
export {};
