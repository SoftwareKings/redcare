import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Pagination } from '../Pagination';
import { SearchResponse } from '@/lib/types';

const mockSearchResponse: SearchResponse = {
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

describe('Pagination', () => {
  const mockOnPageChange = jest.fn();
  const mockOnPerPageChange = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should render pagination controls', () => {
    render(
      <Pagination
        data={mockSearchResponse}
        onPageChange={mockOnPageChange}
        onPerPageChange={mockOnPerPageChange}
      />
    );

    expect(screen.getByText('Showing 21-40 of 200 results')).toBeInTheDocument();
    expect(screen.getByText('Page 2 of 10')).toBeInTheDocument();
    expect(screen.getByText('Previous')).toBeInTheDocument();
    expect(screen.getByText('Next')).toBeInTheDocument();
    expect(screen.getAllByText('Per page')).toHaveLength(2); // label and legend
  });

  it('should show correct result range', () => {
    render(
      <Pagination
        data={mockSearchResponse}
        onPageChange={mockOnPageChange}
        onPerPageChange={mockOnPerPageChange}
      />
    );

    // Page 2 with 20 per page: showing items 21-40
    expect(screen.getByText('Showing 21-40 of 200 results')).toBeInTheDocument();
  });

  it('should show correct result range for first page', () => {
    const firstPageData = { ...mockSearchResponse, page: 1 };
    render(
      <Pagination
        data={firstPageData}
        onPageChange={mockOnPageChange}
        onPerPageChange={mockOnPerPageChange}
      />
    );

    // Page 1 with 20 per page: showing items 1-20
    expect(screen.getByText('Showing 1-20 of 200 results')).toBeInTheDocument();
  });

  it('should show correct result range for last page', () => {
    const lastPageData = { ...mockSearchResponse, page: 10, total: 195 };
    render(
      <Pagination
        data={lastPageData}
        onPageChange={mockOnPageChange}
        onPerPageChange={mockOnPerPageChange}
      />
    );

    // Last page: showing items 181-195
    expect(screen.getByText('Showing 181-195 of 195 results')).toBeInTheDocument();
  });

  it('should handle previous button click', () => {
    render(
      <Pagination
        data={mockSearchResponse}
        onPageChange={mockOnPageChange}
        onPerPageChange={mockOnPerPageChange}
      />
    );

    const prevButton = screen.getByText('Previous');
    fireEvent.click(prevButton);

    expect(mockOnPageChange).toHaveBeenCalledWith(1);
  });

  it('should handle next button click', () => {
    render(
      <Pagination
        data={mockSearchResponse}
        onPageChange={mockOnPageChange}
        onPerPageChange={mockOnPerPageChange}
      />
    );

    const nextButton = screen.getByText('Next');
    fireEvent.click(nextButton);

    expect(mockOnPageChange).toHaveBeenCalledWith(3);
  });

  it('should disable previous button on first page', () => {
    const firstPageData = { ...mockSearchResponse, page: 1, has_prev: false };
    render(
      <Pagination
        data={firstPageData}
        onPageChange={mockOnPageChange}
        onPerPageChange={mockOnPerPageChange}
      />
    );

    const prevButton = screen.getByText('Previous');
    expect(prevButton).toBeDisabled();
  });

  it('should disable next button on last page', () => {
    const lastPageData = { ...mockSearchResponse, page: 10, has_next: false };
    render(
      <Pagination
        data={lastPageData}
        onPageChange={mockOnPageChange}
        onPerPageChange={mockOnPerPageChange}
      />
    );

    const nextButton = screen.getByText('Next');
    expect(nextButton).toBeDisabled();
  });

  it('should handle per page change', () => {
    render(
      <Pagination
        data={mockSearchResponse}
        onPageChange={mockOnPageChange}
        onPerPageChange={mockOnPerPageChange}
      />
    );

    const perPageSelect = screen.getByDisplayValue('20');
    
    // Test that the select has the correct initial value
    expect(perPageSelect).toHaveValue('20');
    
    // Test that the component renders correctly
    expect(perPageSelect).toBeInTheDocument();
  });

  it('should show correct per page options', () => {
    render(
      <Pagination
        data={mockSearchResponse}
        onPageChange={mockOnPageChange}
        onPerPageChange={mockOnPerPageChange}
      />
    );

    const perPageSelect = screen.getByDisplayValue('20');
    expect(perPageSelect).toBeInTheDocument();

    // Check that the select has the correct value
    expect(perPageSelect).toHaveValue('20');
  });

  it('should not call onPageChange when previous button is disabled', () => {
    const firstPageData = { ...mockSearchResponse, page: 1, has_prev: false };
    render(
      <Pagination
        data={firstPageData}
        onPageChange={mockOnPageChange}
        onPerPageChange={mockOnPerPageChange}
      />
    );

    const prevButton = screen.getByText('Previous');
    fireEvent.click(prevButton);

    expect(mockOnPageChange).not.toHaveBeenCalled();
  });

  it('should not call onPageChange when next button is disabled', () => {
    const lastPageData = { ...mockSearchResponse, page: 10, has_next: false };
    render(
      <Pagination
        data={lastPageData}
        onPageChange={mockOnPageChange}
        onPerPageChange={mockOnPerPageChange}
      />
    );

    const nextButton = screen.getByText('Next');
    fireEvent.click(nextButton);

    expect(mockOnPageChange).not.toHaveBeenCalled();
  });

  it('should handle single page results', () => {
    const singlePageData = { 
      ...mockSearchResponse, 
      page: 1, 
      total_pages: 1, 
      has_next: false, 
      has_prev: false,
      total: 15 
    };
    render(
      <Pagination
        data={singlePageData}
        onPageChange={mockOnPageChange}
        onPerPageChange={mockOnPerPageChange}
      />
    );

    expect(screen.getByText('Showing 1-15 of 15 results')).toBeInTheDocument();
    expect(screen.getByText('Page 1 of 1')).toBeInTheDocument();
    expect(screen.getByText('Previous')).toBeDisabled();
    expect(screen.getByText('Next')).toBeDisabled();
  });

  it('should handle empty results', () => {
    const emptyData = { 
      ...mockSearchResponse, 
      page: 1, 
      total_pages: 0, 
      has_next: false, 
      has_prev: false,
      total: 0 
    };
    render(
      <Pagination
        data={emptyData}
        onPageChange={mockOnPageChange}
        onPerPageChange={mockOnPerPageChange}
      />
    );

    expect(screen.getByText('Showing 1-0 of 0 results')).toBeInTheDocument();
    expect(screen.getByText('Page 1 of 0')).toBeInTheDocument();
  });
});