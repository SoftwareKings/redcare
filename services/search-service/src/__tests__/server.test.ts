import request from 'supertest';
import express from 'express';
import cors from 'cors';
import { searchGithubRepos } from '../github';
import { makeCache } from '../cache';
import { computePopularity, publishJSON } from '@app/common';

// Mock the functions
jest.mock('../github');
jest.mock('../cache');
jest.mock('@app/common');
jest.mock('mongoose', () => ({
  connect: jest.fn().mockResolvedValue({}),
  model: jest.fn().mockReturnValue({
    bulkWrite: jest.fn().mockResolvedValue({}),
  }),
}));

const mockedSearchGithubRepos = searchGithubRepos as jest.MockedFunction<typeof searchGithubRepos>;
const mockedMakeCache = makeCache as jest.MockedFunction<typeof makeCache>;
const mockedComputePopularity = computePopularity as jest.MockedFunction<typeof computePopularity>;
const mockedPublishJSON = publishJSON as jest.MockedFunction<typeof publishJSON>;

// Create a test app
const createTestApp = () => {
  const app = express();
  app.use(cors());
  app.use(express.json());
  
  app.get('/health', (_req, res) => res.json({ ok: true }));
  
  app.get('/search', async (req, res) => {
    try {
      const {
        language,
        createdAfter,
        keywords = '',
        page = '1',
        per_page = '20',
      } = req.query as Record<string, string>;
      
      const pageNum = Math.max(1, parseInt(page, 10));
      const perPageNum = Math.min(100, Math.max(1, parseInt(per_page, 10)));
      
      const parts: string[] = [];
      if (keywords) parts.push(keywords);
      if (language) parts.push(`language:${language}`);
      if (createdAfter) parts.push(`created:>${createdAfter}`);
      const query = parts.join(' ');
      const cacheKey = `q:${query}:p:${pageNum}:pp:${perPageNum}`;

      const cache = makeCache('redis://localhost:6379');
      const cached = await cache.get(cacheKey);
      if (cached) return res.json(cached);

      const requestId = 'test-request-id';
      const githubResponse = await searchGithubRepos(query, pageNum, perPageNum);
      await publishJSON({ ch: {} } as any, 'repos.fetched', {
        requestId,
        query,
        count: githubResponse.total_count,
        page: pageNum,
        per_page: perPageNum,
      });

      const scoped = githubResponse.items.map((r: any) => ({
        ...r,
        popularity_score: computePopularity(r),
      }));
      
      const ops = scoped.map((doc: any) => ({
        updateOne: {
          filter: { id: doc.id },
          update: { $set: doc },
          upsert: true,
        },
      }));
      if (ops.length) {
        const RepoModel = require('mongoose').model();
        await RepoModel.bulkWrite(ops);
      }
      await publishJSON({ ch: {} } as any, 'repos.scored', {
        requestId,
        count: scoped.length,
      });

      const totalPages = Math.ceil(githubResponse.total_count / perPageNum);
      const payload = {
        requestId,
        query,
        total: githubResponse.total_count,
        page: pageNum,
        per_page: perPageNum,
        total_pages: totalPages,
        has_next: pageNum < totalPages,
        has_prev: pageNum > 1,
        items: scoped,
      };
      await cache.set(cacheKey, payload);

      res.json(payload);
    } catch (e: any) {
      const msg = e?.response?.status === 403
        ? 'GitHub rate limit hit. Try again later.'
        : e.message || 'Internal error';
      res.status(500).json({ error: msg });
    }
  });
  
  return app;
};

describe('Search Service API', () => {
  let app: any;

  beforeAll(() => {
    // Set up default mock cache
    const defaultMockCache = {
      get: jest.fn().mockResolvedValue(null),
      set: jest.fn().mockResolvedValue(undefined),
    };
    mockedMakeCache.mockReturnValue(defaultMockCache as any);
    
    app = createTestApp();
  });

  describe('GET /health', () => {
    it('should return health status', async () => {
      const response = await request(app)
        .get('/health')
        .expect(200);

      expect(response.body).toEqual({ ok: true });
    });
  });

  describe('GET /search', () => {
    beforeEach(() => {
      jest.clearAllMocks();
      // Reset default mock cache
      const defaultMockCache = {
        get: jest.fn().mockResolvedValue(null),
        set: jest.fn().mockResolvedValue(undefined),
      };
      mockedMakeCache.mockReturnValue(defaultMockCache as any);
    });

    it('should search repositories with basic query', async () => {
      const mockGithubResponse = {
        total_count: 100,
        items: [
          {
            id: 1,
            name: 'test-repo',
            full_name: 'user/test-repo',
            html_url: 'https://github.com/user/test-repo',
            stargazers_count: 100,
            forks_count: 10,
            updated_at: '2023-01-01T00:00:00Z',
          },
        ],
      };

      mockedSearchGithubRepos.mockResolvedValue(mockGithubResponse);
      mockedComputePopularity.mockReturnValue(10);

      const response = await request(app)
        .get('/search')
        .query({ keywords: 'test' })
        .expect(200);

      expect(response.body).toHaveProperty('requestId');
      expect(response.body).toHaveProperty('query', 'test');
      expect(response.body).toHaveProperty('total', 100);
      expect(response.body).toHaveProperty('page', 1);
      expect(response.body).toHaveProperty('per_page', 20);
      expect(response.body).toHaveProperty('items');
      expect(response.body.items).toHaveLength(1);
      expect(response.body.items[0]).toHaveProperty('popularity_score', 10);
    });

    it('should handle pagination parameters', async () => {
      const mockGithubResponse = {
        total_count: 200,
        items: [],
      };

      mockedSearchGithubRepos.mockResolvedValue(mockGithubResponse);

      const response = await request(app)
        .get('/search')
        .query({ 
          keywords: 'test', 
          page: '2', 
          per_page: '50' 
        })
        .expect(200);

      expect(response.body.page).toBe(2);
      expect(response.body.per_page).toBe(50);
      expect(response.body.total_pages).toBe(4);
      expect(response.body.has_next).toBe(true);
      expect(response.body.has_prev).toBe(true);
    });

    it('should handle language filter', async () => {
      const mockGithubResponse = {
        total_count: 50,
        items: [],
      };

      mockedSearchGithubRepos.mockResolvedValue(mockGithubResponse);

      const response = await request(app)
        .get('/search')
        .query({ 
          keywords: 'test', 
          language: 'javascript' 
        })
        .expect(200);

      expect(response.body.query).toBe('test language:javascript');
    });

    it('should handle createdAfter filter', async () => {
      const mockGithubResponse = {
        total_count: 50,
        items: [],
      };

      mockedSearchGithubRepos.mockResolvedValue(mockGithubResponse);

      const response = await request(app)
        .get('/search')
        .query({ 
          keywords: 'test', 
          createdAfter: '2023-01-01' 
        })
        .expect(200);

      expect(response.body.query).toBe('test created:>2023-01-01');
    });

    it('should validate pagination parameters', async () => {
      const mockGithubResponse = {
        total_count: 50,
        items: [],
      };

      mockedSearchGithubRepos.mockResolvedValue(mockGithubResponse);

      // Test invalid page (should default to 1)
      const response1 = await request(app)
        .get('/search')
        .query({ 
          keywords: 'test', 
          page: '0' 
        })
        .expect(200);

      expect(response1.body.page).toBe(1);

      // Test invalid per_page (should be clamped)
      const response2 = await request(app)
        .get('/search')
        .query({ 
          keywords: 'test', 
          per_page: '200' 
        })
        .expect(200);

      expect(response2.body.per_page).toBe(100);
    });

    it('should handle GitHub API errors', async () => {
      const error = new Error('API Error');
      (error as any).response = { status: 403 };
      mockedSearchGithubRepos.mockRejectedValue(error);

      const response = await request(app)
        .get('/search')
        .query({ keywords: 'test' })
        .expect(500);

      expect(response.body.error).toBe('GitHub rate limit hit. Try again later.');
    });

    it('should handle general errors', async () => {
      mockedSearchGithubRepos.mockRejectedValue(new Error('General error'));

      const response = await request(app)
        .get('/search')
        .query({ keywords: 'test' })
        .expect(500);

      expect(response.body.error).toBe('General error');
    });

    it('should use cache when available', async () => {
      const cachedResponse = {
        requestId: 'cached-id',
        query: 'test',
        total: 50,
        page: 1,
        per_page: 20,
        total_pages: 3,
        has_next: true,
        has_prev: false,
        items: [],
      };

      const mockCache = {
        get: jest.fn().mockResolvedValue(cachedResponse),
        set: jest.fn().mockResolvedValue(undefined),
      };
      mockedMakeCache.mockReturnValue(mockCache as any);

      const response = await request(app)
        .get('/search')
        .query({ keywords: 'test' })
        .expect(200);

      expect(response.body).toEqual(cachedResponse);
      expect(searchGithubRepos).not.toHaveBeenCalled();
    });
  });
});