// Test setup for api-gateway
import axios from 'axios';

// Mock environment variables
process.env.PORT = '4000';
process.env.SEARCH_URL = 'http://localhost:4001/search';
process.env.CORS_ORIGIN = 'http://localhost:3000';

// Mock axios
jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

// Global test setup
beforeEach(() => {
  // Clear all mocks before each test
  jest.clearAllMocks();
});

// This file is for setup only, not tests
export {};
