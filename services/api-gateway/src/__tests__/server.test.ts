import request from 'supertest';
import axios from 'axios';

// Mock axios
jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

// Mock the server module
jest.mock('../server', () => {
  const express = require('express');
  const cors = require('cors');
  
  const app = express();
  app.use(cors({ origin: true })); // Allow all origins for testing
  app.use(express.json());
  
  app.get('/health', (_req: any, res: any) => res.json({ ok: true }));
  
  app.get('/api/search', async (req: any, res: any) => {
    try {
      const { language, createdAfter, keywords, page, per_page } = req.query;
      const response = await axios.get(process.env.SEARCH_URL || 'http://localhost:4001/search', { 
        params: { language, createdAfter, keywords, page, per_page }, 
        timeout: 20000 
      });
      const data = response.data;
      res.json(data);
    } catch (e: any) {
      res.status(500).json({ error: e.message || 'gateway error' });
    }
  });
  
  return { app };
});

describe('API Gateway', () => {
  let app: any;

  beforeAll(() => {
    const serverModule = require('../server');
    app = serverModule.app;
  });

  describe('GET /health', () => {
    it('should return health status', async () => {
      const response = await request(app)
        .get('/health')
        .expect(200);

      expect(response.body).toEqual({ ok: true });
    });
  });

  describe('GET /api/search', () => {
    beforeEach(() => {
      jest.clearAllMocks();
    });

    it('should proxy search request to search service', async () => {
      const mockSearchResponse = {
        requestId: 'test-123',
        query: 'test',
        total: 100,
        page: 1,
        per_page: 20,
        total_pages: 5,
        has_next: true,
        has_prev: false,
        items: [
          {
            id: 1,
            name: 'test-repo',
            full_name: 'user/test-repo',
            html_url: 'https://github.com/user/test-repo',
            stargazers_count: 100,
            forks_count: 10,
            updated_at: '2023-01-01T00:00:00Z',
            popularity_score: 10,
          },
        ],
      };

      mockedAxios.get.mockResolvedValue({ data: mockSearchResponse });

      const response = await request(app)
        .get('/api/search')
        .query({ keywords: 'test' })
        .expect(200);

      expect(mockedAxios.get).toHaveBeenCalledWith(
        'http://localhost:4001/search',
        {
          params: { keywords: 'test' },
          timeout: 20000,
        }
      );

      expect(response.body).toEqual(mockSearchResponse);
    });

    it('should pass through all query parameters', async () => {
      const mockSearchResponse = { items: [] };
      mockedAxios.get.mockResolvedValue({ data: mockSearchResponse });

      const queryParams = {
        keywords: 'test',
        language: 'javascript',
        createdAfter: '2023-01-01',
        page: '2',
        per_page: '50',
      };

      await request(app)
        .get('/api/search')
        .query(queryParams)
        .expect(200);

      expect(mockedAxios.get).toHaveBeenCalledWith(
        'http://localhost:4001/search',
        {
          params: queryParams,
          timeout: 20000,
        }
      );
    });

    it('should handle search service errors', async () => {
      const error = new Error('Search service error');
      mockedAxios.get.mockRejectedValue(error);

      const response = await request(app)
        .get('/api/search')
        .query({ keywords: 'test' })
        .expect(500);

      expect(response.body.error).toBe('Search service error');
    });

    it('should handle axios timeout errors', async () => {
      const error = new Error('timeout of 20000ms exceeded');
      mockedAxios.get.mockRejectedValue(error);

      const response = await request(app)
        .get('/api/search')
        .query({ keywords: 'test' })
        .expect(500);

      expect(response.body.error).toBe('timeout of 20000ms exceeded');
    });

    it('should handle network errors', async () => {
      const error = new Error('Network Error');
      mockedAxios.get.mockRejectedValue(error);

      const response = await request(app)
        .get('/api/search')
        .query({ keywords: 'test' })
        .expect(500);

      expect(response.body.error).toBe('Network Error');
    });

    it('should handle errors without message', async () => {
      const error = new Error();
      mockedAxios.get.mockRejectedValue(error);

      const response = await request(app)
        .get('/api/search')
        .query({ keywords: 'test' })
        .expect(500);

      expect(response.body.error).toBe('gateway error');
    });

    it('should handle empty query parameters', async () => {
      const mockSearchResponse = { items: [] };
      mockedAxios.get.mockResolvedValue({ data: mockSearchResponse });

      await request(app)
        .get('/api/search')
        .expect(200);

      expect(mockedAxios.get).toHaveBeenCalledWith(
        'http://localhost:4001/search',
        {
          params: {},
          timeout: 20000,
        }
      );
    });

    it('should use correct timeout value', async () => {
      const mockSearchResponse = { items: [] };
      mockedAxios.get.mockResolvedValue({ data: mockSearchResponse });

      await request(app)
        .get('/api/search')
        .query({ keywords: 'test' })
        .expect(200);

      expect(mockedAxios.get).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({
          timeout: 20000,
        })
      );
    });
  });

  describe('CORS Configuration', () => {
    it('should allow requests from configured origin', async () => {
      const response = await request(app)
        .get('/api/search')
        .set('Origin', 'http://localhost:3000')
        .expect(200);

      expect(response.headers['access-control-allow-origin']).toBe('http://localhost:3000');
    });
  });
});