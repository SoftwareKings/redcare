// Mock axios
jest.mock('axios', () => ({
  get: jest.fn(),
}))

// Mock environment variables
process.env.PORT = '4000'
process.env.SEARCH_URL = 'http://localhost:4001/search'
process.env.CORS_ORIGIN = 'http://localhost:3000'
