import * as Yup from 'yup';
import { searchSchema, SearchFormValues } from '../schema';

describe('Search Schema', () => {
  describe('language field', () => {
    it('should validate required language', async () => {
      const validData = {
        language: 'JavaScript',
        createdAfter: '2023-01-01',
        keywords: 'test',
      };

      await expect(searchSchema.validate(validData)).resolves.toEqual(validData);
    });

    it('should reject empty language', async () => {
      const invalidData = {
        language: '',
        createdAfter: '2023-01-01',
        keywords: 'test',
      };

      await expect(searchSchema.validate(invalidData)).rejects.toThrow('Language is required');
    });

    it('should reject undefined language', async () => {
      const invalidData = {
        createdAfter: '2023-01-01',
        keywords: 'test',
      };

      await expect(searchSchema.validate(invalidData)).rejects.toThrow('Language is required');
    });

    it('should accept various programming languages', async () => {
      const languages = ['JavaScript', 'TypeScript', 'Python', 'Java', 'C++', 'Go', 'Rust', 'PHP'];
      
      for (const language of languages) {
        const data = {
          language,
          createdAfter: '2023-01-01',
          keywords: 'test',
        };
        
        await expect(searchSchema.validate(data)).resolves.toEqual(data);
      }
    });
  });

  describe('createdAfter field', () => {
    it('should validate correct date format', async () => {
      const validData = {
        language: 'JavaScript',
        createdAfter: '2023-01-01',
        keywords: 'test',
      };

      await expect(searchSchema.validate(validData)).resolves.toEqual(validData);
    });

    it('should reject invalid date format', async () => {
      const invalidData = {
        language: 'JavaScript',
        createdAfter: '01/01/2023',
        keywords: 'test',
      };

      await expect(searchSchema.validate(invalidData)).rejects.toThrow('Use YYYY-MM-DD');
    });

    it('should reject empty createdAfter', async () => {
      const invalidData = {
        language: 'JavaScript',
        createdAfter: '',
        keywords: 'test',
      };

      await expect(searchSchema.validate(invalidData)).rejects.toThrow('Earliest created date is required');
    });

    it('should reject undefined createdAfter', async () => {
      const invalidData = {
        language: 'JavaScript',
        keywords: 'test',
      };

      await expect(searchSchema.validate(invalidData)).rejects.toThrow('Earliest created date is required');
    });

    it('should accept various valid dates', async () => {
      const dates = [
        '2020-01-01',
        '2023-12-31',
        '2021-06-15',
        '2020-02-29', // Leap year
        '2024-02-29', // Leap year
      ];
      
      for (const date of dates) {
        const data = {
          language: 'JavaScript',
          createdAfter: date,
          keywords: 'test',
        };
        
        await expect(searchSchema.validate(data)).resolves.toEqual(data);
      }
    });

    it('should reject malformed dates', async () => {
      const invalidDates = [
        '2023-13-01', // Invalid month
        '2023-01-32', // Invalid day
        '2023-02-30', // Invalid day for February
        '2023-04-31', // Invalid day for April
        '23-01-01',   // Wrong year format
        '2023-1-1',   // Wrong month/day format
        '2023/01/01', // Wrong separator
        '01-01-2023', // Wrong order
      ];
      
      for (const date of invalidDates) {
        const data = {
          language: 'JavaScript',
          createdAfter: date,
          keywords: 'test',
        };
        
        await expect(searchSchema.validate(data)).rejects.toThrow('Use YYYY-MM-DD');
      }
    });
  });

  describe('keywords field', () => {
    it('should validate optional keywords', async () => {
      const validData = {
        language: 'JavaScript',
        createdAfter: '2023-01-01',
        keywords: 'react hooks',
      };

      await expect(searchSchema.validate(validData)).resolves.toEqual(validData);
    });

    it('should accept empty keywords', async () => {
      const validData = {
        language: 'JavaScript',
        createdAfter: '2023-01-01',
        keywords: '',
      };

      await expect(searchSchema.validate(validData)).resolves.toEqual(validData);
    });

    it('should accept undefined keywords', async () => {
      const validData = {
        language: 'JavaScript',
        createdAfter: '2023-01-01',
      };

      await expect(searchSchema.validate(validData)).resolves.toEqual(validData);
    });

    it('should reject keywords that are too long', async () => {
      const invalidData = {
        language: 'JavaScript',
        createdAfter: '2023-01-01',
        keywords: 'a'.repeat(101), // 101 characters
      };

      await expect(searchSchema.validate(invalidData)).rejects.toThrow('Keep it concise');
    });

    it('should accept keywords at the limit', async () => {
      const validData = {
        language: 'JavaScript',
        createdAfter: '2023-01-01',
        keywords: 'a'.repeat(100), // 100 characters
      };

      await expect(searchSchema.validate(validData)).resolves.toEqual(validData);
    });

    it('should accept various keyword formats', async () => {
      const keywords = [
        'react',
        'react hooks',
        'machine learning',
        'web development',
        'data science & analytics',
        'react + typescript',
        'node.js express',
        'python django',
        'java spring boot',
        'c++ algorithms',
      ];
      
      for (const keyword of keywords) {
        const data = {
          language: 'JavaScript',
          createdAfter: '2023-01-01',
          keywords: keyword,
        };
        
        await expect(searchSchema.validate(data)).resolves.toEqual(data);
      }
    });
  });

  describe('complete validation', () => {
    it('should validate complete valid data', async () => {
      const validData: SearchFormValues = {
        language: 'TypeScript',
        createdAfter: '2023-01-01',
        keywords: 'react hooks',
      };

      await expect(searchSchema.validate(validData)).resolves.toEqual(validData);
    });

    it('should reject data with multiple errors', async () => {
      const invalidData = {
        language: '',
        createdAfter: 'invalid-date',
        keywords: 'a'.repeat(101),
      };

      await expect(searchSchema.validate(invalidData)).rejects.toThrow();
    });

    it('should validate minimal valid data', async () => {
      const minimalData: SearchFormValues = {
        language: 'JavaScript',
        createdAfter: '2023-01-01',
      };

      await expect(searchSchema.validate(minimalData)).resolves.toEqual(minimalData);
    });
  });

  describe('type inference', () => {
    it('should correctly infer SearchFormValues type', () => {
      const data: SearchFormValues = {
        language: 'JavaScript',
        createdAfter: '2023-01-01',
        keywords: 'test',
      };

      expect(data.language).toBe('JavaScript');
      expect(data.createdAfter).toBe('2023-01-01');
      expect(data.keywords).toBe('test');
    });

    it('should allow optional keywords in type', () => {
      const data: SearchFormValues = {
        language: 'JavaScript',
        createdAfter: '2023-01-01',
      };

      expect(data.language).toBe('JavaScript');
      expect(data.createdAfter).toBe('2023-01-01');
      expect(data.keywords).toBeUndefined();
    });
  });
});