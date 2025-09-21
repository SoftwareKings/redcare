import axios from 'axios';
import { searchGithubRepos } from '../github';

jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

describe('GitHub Service', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('searchGithubRepos', () => {
    it('should search repositories with default parameters', async () => {
      const mockResponse = {
        data: {
          total_count: 100,
          items: [
            {
              id: 1,
              name: 'test-repo',
              full_name: 'user/test-repo',
              html_url: 'https://github.com/user/test-repo',
              description: 'A test repository',
              language: 'TypeScript',
              stargazers_count: 100,
              forks_count: 10,
              updated_at: '2023-01-01T00:00:00Z',
            },
          ],
        },
      };

      mockedAxios.get.mockResolvedValue(mockResponse);

      const result = await searchGithubRepos('test query');

      expect(mockedAxios.get).toHaveBeenCalledWith(
        'https://api.github.com/search/repositories',
        {
          params: {
            q: 'test query',
            sort: 'stars',
            order: 'desc',
            page: 1,
            per_page: 50,
          },
          headers: {
            Accept: 'application/vnd.github+json',
            'X-GitHub-Api-Version': '2022-11-28',
          },
          timeout: 15000,
        }
      );
      expect(result).toEqual(mockResponse.data);
    });

    it('should search repositories with custom parameters', async () => {
      const mockResponse = {
        data: {
          total_count: 200,
          items: [],
        },
      };

      mockedAxios.get.mockResolvedValue(mockResponse);

      const result = await searchGithubRepos('test query', 2, 25);

      expect(mockedAxios.get).toHaveBeenCalledWith(
        'https://api.github.com/search/repositories',
        {
          params: {
            q: 'test query',
            sort: 'stars',
            order: 'desc',
            page: 2,
            per_page: 25,
          },
          headers: {
            Accept: 'application/vnd.github+json',
            'X-GitHub-Api-Version': '2022-11-28',
          },
          timeout: 15000,
        }
      );
      expect(result).toEqual(mockResponse.data);
    });

    it('should handle API errors', async () => {
      const error = new Error('API Error');
      mockedAxios.get.mockRejectedValue(error);

      await expect(searchGithubRepos('test query')).rejects.toThrow('API Error');
    });

    it('should handle network errors', async () => {
      const error = new Error('Network Error');
      mockedAxios.get.mockRejectedValue(error);

      await expect(searchGithubRepos('test query')).rejects.toThrow('Network Error');
    });

    it('should handle timeout errors', async () => {
      const error = new Error('timeout of 15000ms exceeded');
      mockedAxios.get.mockRejectedValue(error);

      await expect(searchGithubRepos('test query')).rejects.toThrow('timeout of 15000ms exceeded');
    });
  });
});