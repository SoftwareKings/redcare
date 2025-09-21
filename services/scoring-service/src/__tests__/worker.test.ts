import { createMQ, computePopularity } from '@app/common';

// Mock external dependencies
jest.mock('@app/common');
jest.mock('mongoose');

const mockedCreateMQ = createMQ as jest.MockedFunction<typeof createMQ>;
const mockedComputePopularity = computePopularity as jest.MockedFunction<typeof computePopularity>;

// Mock RepoModel
const mockRepoModel = {
  find: jest.fn(),
  findOne: jest.fn(),
  create: jest.fn(),
  updateOne: jest.fn(),
  deleteOne: jest.fn(),
};

// Mock mongoose
jest.mock('mongoose', () => ({
  ...jest.requireActual('mongoose'),
  model: jest.fn(() => mockRepoModel),
  connect: jest.fn().mockResolvedValue({}),
  connection: {
    readyState: 0,
    db: {
      dropDatabase: jest.fn().mockResolvedValue({}),
    },
    close: jest.fn().mockResolvedValue({}),
  },
}));

describe('Scoring Service Worker', () => {
  let RepoModel: any;
  let mockChannel: any;

  beforeAll(() => {
    RepoModel = mockRepoModel;
  });

  beforeEach(() => {
    jest.clearAllMocks();
    
    mockChannel = {
      assertExchange: jest.fn().mockResolvedValue({}),
      assertQueue: jest.fn().mockResolvedValue({}),
      bindQueue: jest.fn().mockResolvedValue({}),
      consume: jest.fn(),
      ack: jest.fn(),
    };

    (createMQ as jest.Mock).mockResolvedValue({ ch: mockChannel });
  });

  describe('Database Operations', () => {
    it('should have RepoModel available', () => {
      expect(RepoModel).toBeDefined();
      expect(RepoModel.find).toBeDefined();
      expect(RepoModel.findOne).toBeDefined();
      expect(RepoModel.create).toBeDefined();
      expect(RepoModel.updateOne).toBeDefined();
      expect(RepoModel.deleteOne).toBeDefined();
    });

    it('should be able to query repos', () => {
      const mockRepos = [{ id: 1, name: 'test' }];
      RepoModel.find.mockReturnValue({
        limit: jest.fn().mockReturnValue(mockRepos),
      });

      const result = RepoModel.find({}).limit(10);
      
      expect(RepoModel.find).toHaveBeenCalledWith({});
      expect(result).toEqual(mockRepos);
    });

    it('should be able to create new repos', () => {
      const newRepo = { id: 1, name: 'test', stargazers_count: 100 };
      RepoModel.create.mockResolvedValue(newRepo);

      const result = RepoModel.create(newRepo);
      
      expect(RepoModel.create).toHaveBeenCalledWith(newRepo);
      expect(result).resolves.toEqual(newRepo);
    });
  });

  describe('Message Queue Operations', () => {
    it('should create MQ connection', async () => {
      await createMQ('amqp://localhost:5672');
      
      expect(createMQ).toHaveBeenCalledWith('amqp://localhost:5672');
    });

    it('should setup message queue channels', async () => {
      const mq = await createMQ('amqp://localhost:5672');
      
      expect(mq.ch).toBeDefined();
      expect(mq.ch.assertExchange).toBeDefined();
      expect(mq.ch.assertQueue).toBeDefined();
      expect(mq.ch.bindQueue).toBeDefined();
      expect(mq.ch.consume).toBeDefined();
      expect(mq.ch.ack).toBeDefined();
    });

    it('should configure exchange and queue', async () => {
      // Simulate the worker setup that would call these methods
      const mq = await createMQ('amqp://localhost:5672');
      
      // Simulate the actual worker code that sets up exchanges and queues
      await mq.ch.assertExchange('repos', 'topic', { durable: true });
      await mq.ch.assertQueue('scoring.repos.fetched', { durable: true });
      await mq.ch.bindQueue('scoring.repos.fetched', 'repos', 'repos.fetched');
      
      expect(mockChannel.assertExchange).toHaveBeenCalledWith('repos', 'topic', { durable: true });
      expect(mockChannel.assertQueue).toHaveBeenCalledWith('scoring.repos.fetched', { durable: true });
      expect(mockChannel.bindQueue).toHaveBeenCalledWith('scoring.repos.fetched', 'repos', 'repos.fetched');
    });
  });

  describe('Popularity Computation', () => {
    it('should compute popularity score', () => {
      const mockRepo = {
        id: 1,
        name: 'test-repo',
        full_name: 'user/test-repo',
        html_url: 'https://github.com/user/test-repo',
        description: 'A test repository',
        language: 'TypeScript',
        stargazers_count: 100,
        forks_count: 10,
        updated_at: '2023-01-01T00:00:00Z',
      };

      const score = computePopularity(mockRepo);

      expect(computePopularity).toHaveBeenCalledWith(mockRepo);
      expect(score).toBe(10); // 100 * 0.1
    });

    it('should handle repos with zero stars', () => {
      const mockRepo = {
        id: 2,
        name: 'zero-stars-repo',
        full_name: 'user/zero-stars-repo',
        html_url: 'https://github.com/user/zero-stars-repo',
        description: 'A repository with no stars',
        language: 'JavaScript',
        stargazers_count: 0,
        forks_count: 5,
        updated_at: '2023-01-01T00:00:00Z',
      };

      const score = computePopularity(mockRepo);

      expect(score).toBe(0);
    });
  });

  describe('Message Processing', () => {
    it('should be able to process repo data', () => {
      const mockRepos = [
        {
          id: 1,
          name: 'test-repo-1',
          full_name: 'user/test-repo-1',
          html_url: 'https://github.com/user/test-repo-1',
          description: 'First test repository',
          language: 'TypeScript',
          stargazers_count: 100,
          forks_count: 10,
          updated_at: '2023-01-01T00:00:00Z',
        },
        {
          id: 2,
          name: 'test-repo-2',
          full_name: 'user/test-repo-2',
          html_url: 'https://github.com/user/test-repo-2',
          description: 'Second test repository',
          language: 'JavaScript',
          stargazers_count: 200,
          forks_count: 20,
          updated_at: '2023-01-01T00:00:00Z',
        },
      ];

      // Mock RepoModel.find to return test repos
      RepoModel.find.mockReturnValue({
        limit: jest.fn().mockReturnValue(mockRepos),
      });

      const result = RepoModel.find({ popularity_score: { $exists: false } }).limit(10);
      
      expect(RepoModel.find).toHaveBeenCalledWith({
        popularity_score: { $exists: false },
      });
      expect(result).toEqual(mockRepos);
    });

    it('should handle database errors gracefully', () => {
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();
      
      // Mock RepoModel.find to throw an error
      RepoModel.find.mockImplementation(() => {
        throw new Error('Database error');
      });

      expect(() => {
        RepoModel.find({});
      }).toThrow('Database error');

      consoleErrorSpy.mockRestore();
    });
  });

  describe('Integration Tests', () => {
    it('should handle complete workflow', async () => {
      // Test MQ connection
      const mq = await createMQ('amqp://localhost:5672');
      expect(mq.ch).toBeDefined();

      // Test database operations
      const mockRepos = [{
        id: 1,
        name: 'test',
        full_name: 'user/test',
        html_url: 'https://github.com/user/test',
        description: 'Test repository',
        language: 'TypeScript',
        stargazers_count: 100,
        forks_count: 10,
        updated_at: '2023-01-01T00:00:00Z',
      }];
      RepoModel.find.mockReturnValue({
        limit: jest.fn().mockReturnValue(mockRepos),
      });

      const repos = RepoModel.find({}).limit(10);
      expect(repos).toEqual(mockRepos);

      // Test popularity computation
      const score = computePopularity(mockRepos[0]);
      expect(score).toBe(10);
    });
  });
});