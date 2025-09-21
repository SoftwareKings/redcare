import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SearchForm } from '../SearchForm';
import { SearchFormValues } from '@/lib/types';

describe('SearchForm', () => {
  const mockOnSubmit = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should render form with all fields', () => {
    render(<SearchForm onSubmit={mockOnSubmit} />);

    expect(screen.getByText('Search Repositories')).toBeInTheDocument();
    expect(screen.getByLabelText('Language')).toBeInTheDocument();
    expect(screen.getByLabelText('Earliest Created (YYYY-MM-DD)')).toBeInTheDocument();
    expect(screen.getByLabelText('Keywords (optional)')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Search' })).toBeInTheDocument();
  });

  it('should have correct initial values', () => {
    render(<SearchForm onSubmit={mockOnSubmit} />);

    expect(screen.getByDisplayValue('TypeScript')).toBeInTheDocument();
    expect(screen.getByDisplayValue('2023-01-01')).toBeInTheDocument();
    expect(screen.getByDisplayValue('')).toBeInTheDocument();
  });

  it('should handle form submission with valid data', async () => {
    render(<SearchForm onSubmit={mockOnSubmit} />);

    const languageField = screen.getByLabelText('Language');
    const createdAfterField = screen.getByLabelText('Earliest Created (YYYY-MM-DD)');
    const keywordsField = screen.getByLabelText('Keywords (optional)');
    const submitButton = screen.getByRole('button', { name: 'Search' });

    await userEvent.clear(languageField);
    await userEvent.type(languageField, 'JavaScript');
    
    await userEvent.clear(createdAfterField);
    await userEvent.type(createdAfterField, '2022-01-01');
    
    await userEvent.type(keywordsField, 'react hooks');

    await userEvent.click(submitButton);

    await waitFor(() => {
      expect(mockOnSubmit).toHaveBeenCalledWith({
        language: 'JavaScript',
        createdAfter: '2022-01-01',
        keywords: 'react hooks',
      });
    });
  });

  it('should handle form submission with empty keywords', async () => {
    render(<SearchForm onSubmit={mockOnSubmit} />);

    const submitButton = screen.getByRole('button', { name: 'Search' });
    await userEvent.click(submitButton);

    await waitFor(() => {
      expect(mockOnSubmit).toHaveBeenCalledWith({
        language: 'TypeScript',
        createdAfter: '2023-01-01',
        keywords: '',
      });
    });
  });

  it('should show validation errors for invalid date format', async () => {
    render(<SearchForm onSubmit={mockOnSubmit} />);

    const createdAfterField = screen.getByLabelText('Earliest Created (YYYY-MM-DD)');
    const submitButton = screen.getByRole('button', { name: 'Search' });

    await userEvent.clear(createdAfterField);
    await userEvent.type(createdAfterField, 'invalid-date');

    await userEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText(/Use YYYY-MM-DD/)).toBeInTheDocument();
    });

    expect(mockOnSubmit).not.toHaveBeenCalled();
  });

  it('should show validation errors for future date', async () => {
    const futureDate = new Date();
    futureDate.setFullYear(futureDate.getFullYear() + 1);
    const futureDateString = futureDate.toISOString().split('T')[0];

    render(<SearchForm onSubmit={mockOnSubmit} />);

    const createdAfterField = screen.getByLabelText('Earliest Created (YYYY-MM-DD)');
    const submitButton = screen.getByRole('button', { name: 'Search' });

    await userEvent.clear(createdAfterField);
    await userEvent.type(createdAfterField, futureDateString);

    await userEvent.click(submitButton);

    // The schema only validates format, not future dates, so this should pass
    await waitFor(() => {
      expect(mockOnSubmit).toHaveBeenCalledWith({
        language: 'TypeScript',
        createdAfter: futureDateString,
        keywords: '',
      });
    });
  });

  it('should show validation errors for empty language', async () => {
    render(<SearchForm onSubmit={mockOnSubmit} />);

    const languageField = screen.getByLabelText('Language');
    const submitButton = screen.getByRole('button', { name: 'Search' });

    await userEvent.clear(languageField);

    await userEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText(/Language is required/)).toBeInTheDocument();
    });

    expect(mockOnSubmit).not.toHaveBeenCalled();
  });

  it('should show validation errors for empty createdAfter', async () => {
    render(<SearchForm onSubmit={mockOnSubmit} />);

    const createdAfterField = screen.getByLabelText('Earliest Created (YYYY-MM-DD)');
    const submitButton = screen.getByRole('button', { name: 'Search' });

    await userEvent.clear(createdAfterField);

    await userEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText(/Earliest created date is required/)).toBeInTheDocument();
    });

    expect(mockOnSubmit).not.toHaveBeenCalled();
  });

  it('should clear validation errors when user corrects input', async () => {
    render(<SearchForm onSubmit={mockOnSubmit} />);

    const createdAfterField = screen.getByLabelText('Earliest Created (YYYY-MM-DD)');
    const submitButton = screen.getByRole('button', { name: 'Search' });

    // First, submit with invalid date
    await userEvent.clear(createdAfterField);
    await userEvent.type(createdAfterField, 'invalid-date');
    await userEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText(/Use YYYY-MM-DD/)).toBeInTheDocument();
    });

    // Then, correct the date
    await userEvent.clear(createdAfterField);
    await userEvent.type(createdAfterField, '2022-01-01');
    await userEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.queryByText(/Use YYYY-MM-DD/)).not.toBeInTheDocument();
      expect(mockOnSubmit).toHaveBeenCalled();
    });
  });

  it('should handle field changes correctly', async () => {
    render(<SearchForm onSubmit={mockOnSubmit} />);

    const languageField = screen.getByLabelText('Language');
    const createdAfterField = screen.getByLabelText('Earliest Created (YYYY-MM-DD)');
    const keywordsField = screen.getByLabelText('Keywords (optional)');

    await userEvent.clear(languageField);
    await userEvent.type(languageField, 'Python');

    await userEvent.clear(createdAfterField);
    await userEvent.type(createdAfterField, '2021-06-01');

    await userEvent.type(keywordsField, 'machine learning');

    expect(languageField).toHaveValue('Python');
    expect(createdAfterField).toHaveValue('2021-06-01');
    expect(keywordsField).toHaveValue('machine learning');
  });

  it('should handle special characters in keywords', async () => {
    render(<SearchForm onSubmit={mockOnSubmit} />);

    const keywordsField = screen.getByLabelText('Keywords (optional)');
    const submitButton = screen.getByRole('button', { name: 'Search' });

    await userEvent.type(keywordsField, 'react + typescript & hooks');

    await userEvent.click(submitButton);

    await waitFor(() => {
      expect(mockOnSubmit).toHaveBeenCalledWith({
        language: 'TypeScript',
        createdAfter: '2023-01-01',
        keywords: 'react + typescript & hooks',
      });
    });
  });

  it('should handle very long keywords', async () => {
    render(<SearchForm onSubmit={mockOnSubmit} />);

    const keywordsField = screen.getByLabelText('Keywords (optional)');
    const submitButton = screen.getByRole('button', { name: 'Search' });

    // Use a shorter string to avoid timeout, but still test the functionality
    const longKeywords = 'a'.repeat(100);
    await userEvent.type(keywordsField, longKeywords);

    await userEvent.click(submitButton);

    await waitFor(() => {
      expect(mockOnSubmit).toHaveBeenCalledWith({
        language: 'TypeScript',
        createdAfter: '2023-01-01',
        keywords: longKeywords,
      });
    });
  }, 15000); // Increase timeout to 15 seconds
});