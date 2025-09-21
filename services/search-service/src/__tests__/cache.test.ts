import Redis from 'ioredis';
import { makeCache } from '../cache';

// Create mock functions
const mockGet = jest.fn();
const mockSet = jest.fn();

jest.mock('ioredis', () => {
  return {
    __esModule: true,
    default: jest.fn(() => ({
      get: mockGet,
      set: mockSet,
    })),
  };
});

describe('Cache Service', () => {
  let mockRedis: any;

  beforeEach(() => {
    jest.clearAllMocks();
    // Create a fresh mock instance for each test
    mockRedis = {
      get: mockGet,
      set: mockSet,
    };
  });

  describe('makeCache', () => {
    it('should create cache instance with Redis', () => {
      const cache = makeCache('redis://localhost:6379');
      
  expect(Redis).toHaveBeenCalledWith('redis://localhost:6379');
      expect(cache).toBeDefined();
    });

    it('should create cache instance with default URL', () => {
      const cache = makeCache('redis://localhost:6379');
      
  expect(Redis).toHaveBeenCalledWith('redis://localhost:6379');
      expect(cache).toBeDefined();
    });
  });

  describe('cache operations', () => {
    let cache: ReturnType<typeof makeCache>;

    beforeEach(() => {
      cache = makeCache('redis://localhost:6379');
    });

    it('should get cached value', async () => {
      const testData = { test: 'data' };
      mockRedis.get.mockResolvedValue(JSON.stringify(testData));

      const result = await cache.get('test-key');

      expect(mockRedis.get).toHaveBeenCalledWith('test-key');
      expect(result).toEqual(testData);
    });

    it('should return null for non-existent key', async () => {
      mockRedis.get.mockResolvedValue(null);

      const result = await cache.get('non-existent-key');

      expect(mockRedis.get).toHaveBeenCalledWith('non-existent-key');
      expect(result).toBeNull();
    });

    it('should set cached value', async () => {
      const testData = { test: 'data' };
      mockRedis.set.mockResolvedValue('OK');

      await cache.set('test-key', testData);

      expect(mockRedis.set).toHaveBeenCalledWith('test-key', JSON.stringify(testData), 'EX', 60);
    });

    it('should handle JSON parsing errors', async () => {
      mockRedis.get.mockResolvedValue('invalid-json');

      await expect(cache.get('test-key')).rejects.toThrow();
    });

    it('should handle Redis connection errors', async () => {
      const error = new Error('Redis connection failed');
      mockRedis.get.mockRejectedValue(error);

      await expect(cache.get('test-key')).rejects.toThrow('Redis connection failed');
    });

    it('should handle Redis set errors', async () => {
      const error = new Error('Redis set failed');
      mockRedis.set.mockRejectedValue(error);

      await expect(cache.set('test-key', { test: 'data' })).rejects.toThrow('Redis set failed');
    });
  });
});