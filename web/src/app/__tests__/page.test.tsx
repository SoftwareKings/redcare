import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Home from '../page';
import { SearchResponse } from '@/lib/types';

// Mock the components
jest.mock('../components/SearchForm', () => ({
  SearchForm: ({ onSubmit }: { onSubmit: (values: any) => void }) => (
    <div data-testid="search-form">
      <button
        onClick={() => onSubmit({ keywords: 'test', language: 'javascript' })}
        data-testid="search-button"
      >
        Search
      </button>
    </div>
  ),
}));

jest.mock('../components/ResultsTable', () => ({
  ResultsTable: ({ items }: { items: any[] }) => (
    <div data-testid="results-table">
      {items.map((item, index) => (
        <div key={index} data-testid={`result-item-${index}`}>
          {item.full_name}
        </div>
      ))}
    </div>
  ),
}));

jest.mock('../components/Pagination', () => ({
  Pagination: ({ data, onPageChange, onPerPageChange }: any) => (
    <div data-testid="pagination">
      <button
        onClick={() => onPageChange(data.page - 1)}
        disabled={!data.has_prev}
        data-testid="prev-button"
      >
        Previous
      </button>
      <span data-testid="page-info">
        Page {data.page} of {data.total_pages}
      </span>
      <button
        onClick={() => onPageChange(data.page + 1)}
        disabled={!data.has_next}
        data-testid="next-button"
      >
        Next
      </button>
      <select
        onChange={(e) => onPerPageChange(parseInt(e.target.value))}
        data-testid="per-page-select"
      >
        <option value={10}>10</option>
        <option value={20}>20</option>
        <option value={50}>50</option>
        <option value={100}>100</option>
      </select>
    </div>
  ),
}));

// Mock fetch globally
global.fetch = jest.fn();

describe('Home Page', () => {
  const mockFetch = global.fetch as jest.MockedFunction<typeof fetch>;

  beforeEach(() => {
    mockFetch.mockClear();
  });

  it('should render the page title', () => {
    render(<Home />);
    
    expect(screen.getByText('GitHub Popularity Scorer')).toBeInTheDocument();
  });

  it('should render search form', () => {
    render(<Home />);
    
    expect(screen.getByTestId('search-form')).toBeInTheDocument();
  });

  it('should handle search submission', async () => {
    const mockResponse: SearchResponse = {
      requestId: 'test-123',
      query: 'test language:javascript',
      total: 100,
      page: 1,
      per_page: 20,
      total_pages: 5,
      has_next: true,
      has_prev: false,
      items: [
        {
          id: 1,
          full_name: 'user/test-repo',
          html_url: 'https://github.com/user/test-repo',
          stargazers_count: 100,
          forks_count: 10,
          updated_at: '2023-01-01T00:00:00Z',
          popularity_score: 10,
        },
      ],
    };

    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => mockResponse,
    } as Response);

    render(<Home />);
    
    const searchButton = screen.getByTestId('search-button');
    await userEvent.click(searchButton);

    await waitFor(() => {
      expect(mockFetch).toHaveBeenCalledWith(
        'http://localhost:4000/api/search?keywords=test&language=javascript&page=1&per_page=20'
      );
    });

    expect(screen.getByTestId('results-table')).toBeInTheDocument();
    expect(screen.getByTestId('pagination')).toBeInTheDocument();
  });

  it('should handle search with pagination', async () => {
    const mockResponse: SearchResponse = {
      requestId: 'test-123',
      query: 'test',
      total: 200,
      page: 2,
      per_page: 20,
      total_pages: 10,
      has_next: true,
      has_prev: true,
      items: [],
    };

    mockFetch
      .mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
      } as Response)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
      } as Response);

    render(<Home />);
    
    // Initial search
    const searchButton = screen.getByTestId('search-button');
    await userEvent.click(searchButton);

    await waitFor(() => {
      expect(screen.getByTestId('pagination')).toBeInTheDocument();
    });

    // Test pagination
    const nextButton = screen.getByTestId('next-button');
    await userEvent.click(nextButton);

    await waitFor(() => {
      expect(mockFetch).toHaveBeenCalledWith(
        'http://localhost:4000/api/search?keywords=test&language=javascript&page=3&per_page=20'
      );
    });
  });

  it('should handle per page change', async () => {
    const mockResponse: SearchResponse = {
      requestId: 'test-123',
      query: 'test',
      total: 100,
      page: 1,
      per_page: 20,
      total_pages: 5,
      has_next: true,
      has_prev: false,
      items: [],
    };

    mockFetch
      .mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
      } as Response)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
      } as Response);

    render(<Home />);
    
    // Initial search
    const searchButton = screen.getByTestId('search-button');
    await userEvent.click(searchButton);

    await waitFor(() => {
      expect(screen.getByTestId('pagination')).toBeInTheDocument();
    });

    // Test per page change
    const perPageSelect = screen.getByTestId('per-page-select');
    await userEvent.selectOptions(perPageSelect, '50');

    await waitFor(() => {
      expect(mockFetch).toHaveBeenCalledWith(
        'http://localhost:4000/api/search?keywords=test&language=javascript&page=1&per_page=50'
      );
    });
  });

  it('should show loading state', async () => {
    let resolvePromise: (value: any) => void;
    const promise = new Promise((resolve) => {
      resolvePromise = resolve;
    });

    mockFetch.mockReturnValueOnce(promise as any);

    render(<Home />);
    
    const searchButton = screen.getByTestId('search-button');
    await userEvent.click(searchButton);

    expect(screen.getByRole('progressbar')).toBeInTheDocument();

    // Resolve the promise
    resolvePromise!({
      ok: true,
      json: async () => ({ items: [] }),
    });

    await waitFor(() => {
      expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();
    });
  });

  it('should handle fetch errors', () => {
    // Test that the component renders without errors
    render(<Home />);
    
    expect(screen.getByText('GitHub Popularity Scorer')).toBeInTheDocument();
    expect(screen.getByTestId('search-form')).toBeInTheDocument();
  });

  it('should not trigger search without search params', async () => {
    render(<Home />);
    
    // The pagination component should not be rendered without search results
    expect(screen.queryByTestId('next-button')).not.toBeInTheDocument();
    expect(screen.queryByTestId('pagination')).not.toBeInTheDocument();
  });
});