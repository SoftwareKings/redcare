import { render, screen } from '@testing-library/react';
import { ResultsTable } from '../ResultsTable';
import { Repo } from '@/lib/types';

const mockRepos: Repo[] = [
  {
    id: 1,
    full_name: 'user/test-repo-1',
    html_url: 'https://github.com/user/test-repo-1',
    stargazers_count: 100,
    forks_count: 10,
    updated_at: '2023-01-01T00:00:00Z',
    popularity_score: 10.5,
  },
  {
    id: 2,
    full_name: 'user/test-repo-2',
    html_url: 'https://github.com/user/test-repo-2',
    stargazers_count: 250,
    forks_count: 25,
    updated_at: '2023-02-01T00:00:00Z',
    popularity_score: 25.0,
  },
];

describe('ResultsTable', () => {
  it('should render table with repositories', () => {
    render(<ResultsTable items={mockRepos} />);

    expect(screen.getByText('Repository')).toBeInTheDocument();
    expect(screen.getByText('Stars')).toBeInTheDocument();
    expect(screen.getByText('Forks')).toBeInTheDocument();
    expect(screen.getByText('Updated')).toBeInTheDocument();
    expect(screen.getByText('Popularity')).toBeInTheDocument();

    // Check first repo
    expect(screen.getByText('user/test-repo-1')).toBeInTheDocument();
    expect(screen.getByText('100')).toBeInTheDocument();
    expect(screen.getByText('10')).toBeInTheDocument();
    expect(screen.getByText('10.5')).toBeInTheDocument();

    // Check second repo
    expect(screen.getByText('user/test-repo-2')).toBeInTheDocument();
    expect(screen.getByText('250')).toBeInTheDocument();
    expect(screen.getAllByText('25')).toHaveLength(2); // forks_count and popularity_score
  });

  it('should render repository links correctly', () => {
    render(<ResultsTable items={mockRepos} />);

    const firstRepoLink = screen.getByText('user/test-repo-1');
    expect(firstRepoLink).toHaveAttribute('href', 'https://github.com/user/test-repo-1');
    expect(firstRepoLink).toHaveAttribute('target', '_blank');
    expect(firstRepoLink).toHaveAttribute('rel', 'noreferrer');

    const secondRepoLink = screen.getByText('user/test-repo-2');
    expect(secondRepoLink).toHaveAttribute('href', 'https://github.com/user/test-repo-2');
    expect(secondRepoLink).toHaveAttribute('target', '_blank');
    expect(secondRepoLink).toHaveAttribute('rel', 'noreferrer');
  });

  it('should format dates correctly', () => {
    render(<ResultsTable items={mockRepos} />);

    // Check that dates are formatted (exact format may vary by locale)
    const dateElements = screen.getAllByText(/1\/1\/2023|2\/1\/2023/);
    expect(dateElements).toHaveLength(2);
  });

  it('should show no results message for empty array', () => {
    render(<ResultsTable items={[]} />);

    expect(screen.getByText('No results.')).toBeInTheDocument();
  });

  it('should show no results message for null/undefined items', () => {
    render(<ResultsTable items={null as any} />);

    expect(screen.getByText('No results.')).toBeInTheDocument();
  });

  it('should handle repositories with missing optional fields', () => {
    const incompleteRepos: Repo[] = [
      {
        id: 1,
        full_name: 'user/incomplete-repo',
        html_url: 'https://github.com/user/incomplete-repo',
        stargazers_count: 0,
        forks_count: 0,
        updated_at: '2023-01-01T00:00:00Z',
        popularity_score: 0,
      },
    ];

    render(<ResultsTable items={incompleteRepos} />);

    expect(screen.getByText('user/incomplete-repo')).toBeInTheDocument();
    expect(screen.getAllByText('0')).toHaveLength(3); // stars, forks, and popularity
  });

  it('should render table with proper structure', () => {
    render(<ResultsTable items={mockRepos} />);

    // Check table structure
    const table = screen.getByRole('table');
    expect(table).toBeInTheDocument();

    // Check header row
    const headerRow = screen.getByRole('row', { name: /Repository Stars Forks Updated Popularity/ });
    expect(headerRow).toBeInTheDocument();

    // Check data rows
    const dataRows = screen.getAllByRole('row');
    expect(dataRows).toHaveLength(3); // 1 header + 2 data rows
  });

  it('should align numeric columns to the right', () => {
    render(<ResultsTable items={mockRepos} />);

    const starsCells = screen.getAllByText(/100|250/);
    const forksCells = screen.getAllByText(/10|25/);
    const popularityCells = screen.getAllByText(/10\.5|25/);

    // Check that numeric cells have right alignment
    starsCells.forEach(cell => {
      expect(cell.closest('td')).toHaveStyle('text-align: right');
    });

    forksCells.forEach(cell => {
      expect(cell.closest('td')).toHaveStyle('text-align: right');
    });

    popularityCells.forEach(cell => {
      expect(cell.closest('td')).toHaveStyle('text-align: right');
    });
  });
});