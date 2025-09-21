"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
describe('Type Definitions', () => {
    describe('Repo interface', () => {
        it('should accept valid Repo object', () => {
            const repo = {
                id: 1,
                name: 'test-repo',
                full_name: 'user/test-repo',
                html_url: 'https://github.com/user/test-repo',
                description: 'A test repository',
                language: 'JavaScript',
                stargazers_count: 100,
                forks_count: 20,
                updated_at: '2024-01-01T00:00:00Z',
            };
            expect(repo.id).toBe(1);
            expect(repo.name).toBe('test-repo');
            expect(repo.full_name).toBe('user/test-repo');
            expect(repo.html_url).toBe('https://github.com/user/test-repo');
            expect(repo.description).toBe('A test repository');
            expect(repo.language).toBe('JavaScript');
            expect(repo.stargazers_count).toBe(100);
            expect(repo.forks_count).toBe(20);
            expect(repo.updated_at).toBe('2024-01-01T00:00:00Z');
        });
        it('should accept Repo with minimal required fields', () => {
            const repo = {
                id: 2,
                name: 'minimal-repo',
                full_name: 'user/minimal-repo',
                html_url: 'https://github.com/user/minimal-repo',
                description: null,
                language: null,
                stargazers_count: 0,
                forks_count: 0,
                updated_at: '2024-01-01T00:00:00Z',
            };
            expect(repo.id).toBe(2);
            expect(repo.name).toBe('minimal-repo');
            expect(repo.stargazers_count).toBe(0);
            expect(repo.forks_count).toBe(0);
        });
        it('should accept Repo with null optional fields', () => {
            const repo = {
                id: 3,
                name: 'null-repo',
                full_name: 'user/null-repo',
                html_url: 'https://github.com/user/null-repo',
                description: null,
                language: null,
                stargazers_count: 50,
                forks_count: 10,
                updated_at: '2024-01-01T00:00:00Z',
            };
            expect(repo.description).toBeNull();
            expect(repo.language).toBeNull();
        });
    });
    describe('ScoredRepo interface', () => {
        it('should accept valid ScoredRepo object', () => {
            const scoredRepo = {
                id: 1,
                name: 'scored-repo',
                full_name: 'user/scored-repo',
                html_url: 'https://github.com/user/scored-repo',
                description: 'A scored repository',
                language: 'TypeScript',
                stargazers_count: 500,
                forks_count: 100,
                updated_at: '2024-01-01T00:00:00Z',
                popularity_score: 85.5,
            };
            expect(scoredRepo.id).toBe(1);
            expect(scoredRepo.name).toBe('scored-repo');
            expect(scoredRepo.popularity_score).toBe(85.5);
        });
        it('should accept ScoredRepo with zero popularity score', () => {
            const scoredRepo = {
                id: 2,
                name: 'zero-score-repo',
                full_name: 'user/zero-score-repo',
                html_url: 'https://github.com/user/zero-score-repo',
                description: null,
                language: null,
                stargazers_count: 0,
                forks_count: 0,
                updated_at: '2024-01-01T00:00:00Z',
                popularity_score: 0,
            };
            expect(scoredRepo.popularity_score).toBe(0);
        });
        it('should accept ScoredRepo with maximum popularity score', () => {
            const scoredRepo = {
                id: 3,
                name: 'max-score-repo',
                full_name: 'user/max-score-repo',
                html_url: 'https://github.com/user/max-score-repo',
                description: 'Max score repo',
                language: 'TypeScript',
                stargazers_count: 100000,
                forks_count: 20000,
                updated_at: '2024-01-01T00:00:00Z',
                popularity_score: 100,
            };
            expect(scoredRepo.popularity_score).toBe(100);
        });
        it('should accept ScoredRepo with decimal popularity score', () => {
            const scoredRepo = {
                id: 4,
                name: 'decimal-score-repo',
                full_name: 'user/decimal-score-repo',
                html_url: 'https://github.com/user/decimal-score-repo',
                description: 'Decimal score repo',
                language: 'TypeScript',
                stargazers_count: 123,
                forks_count: 45,
                updated_at: '2024-01-01T00:00:00Z',
                popularity_score: 67.89,
            };
            expect(scoredRepo.popularity_score).toBe(67.89);
        });
    });
    describe('Type compatibility', () => {
        it('should allow Repo to be assigned to ScoredRepo with popularity_score', () => {
            const repo = {
                id: 1,
                name: 'compat-repo',
                full_name: 'user/compat-repo',
                html_url: 'https://github.com/user/compat-repo',
                description: 'Compat repo',
                language: 'TypeScript',
                stargazers_count: 100,
                forks_count: 20,
                updated_at: '2024-01-01T00:00:00Z',
            };
            const scoredRepo = {
                ...repo,
                description: 'Compat repo',
                language: 'TypeScript',
                popularity_score: 75.5,
            };
            expect(scoredRepo.id).toBe(repo.id);
            expect(scoredRepo.name).toBe(repo.name);
            expect(scoredRepo.popularity_score).toBe(75.5);
        });
        it('should allow ScoredRepo to be used where Repo is expected', () => {
            const scoredRepo = {
                id: 1,
                name: 'compat-scored-repo',
                full_name: 'user/compat-scored-repo',
                html_url: 'https://github.com/user/compat-scored-repo',
                description: 'Compat scored repo',
                language: 'TypeScript',
                stargazers_count: 100,
                forks_count: 20,
                updated_at: '2024-01-01T00:00:00Z',
                popularity_score: 75.5,
            };
            // This should work because ScoredRepo extends Repo
            const repo = scoredRepo;
            expect(repo.id).toBe(scoredRepo.id);
            expect(repo.name).toBe(scoredRepo.name);
            expect(repo.stargazers_count).toBe(scoredRepo.stargazers_count);
        });
    });
    describe('Edge cases', () => {
        it('should handle very large numbers', () => {
            const repo = {
                id: Number.MAX_SAFE_INTEGER,
                name: 'large-repo',
                full_name: 'user/large-repo',
                html_url: 'https://github.com/user/large-repo',
                description: 'Large repo',
                language: 'TypeScript',
                stargazers_count: Number.MAX_SAFE_INTEGER,
                forks_count: Number.MAX_SAFE_INTEGER,
                updated_at: '2024-01-01T00:00:00Z',
            };
            expect(repo.id).toBe(Number.MAX_SAFE_INTEGER);
            expect(repo.stargazers_count).toBe(Number.MAX_SAFE_INTEGER);
            expect(repo.forks_count).toBe(Number.MAX_SAFE_INTEGER);
        });
        it('should handle negative numbers', () => {
            const repo = {
                id: -1,
                name: 'negative-repo',
                full_name: 'user/negative-repo',
                html_url: 'https://github.com/user/negative-repo',
                description: 'Negative repo',
                language: 'TypeScript',
                stargazers_count: -1,
                forks_count: -1,
                updated_at: '2024-01-01T00:00:00Z',
            };
            expect(repo.id).toBe(-1);
            expect(repo.stargazers_count).toBe(-1);
            expect(repo.forks_count).toBe(-1);
        });
        it('should handle empty strings', () => {
            const repo = {
                id: 1,
                name: '',
                full_name: '',
                html_url: '',
                description: '',
                language: '',
                stargazers_count: 0,
                forks_count: 0,
                updated_at: '',
            };
            expect(repo.name).toBe('');
            expect(repo.full_name).toBe('');
            expect(repo.html_url).toBe('');
            expect(repo.description).toBe('');
            expect(repo.language).toBe('');
            expect(repo.updated_at).toBe('');
        });
        it('should handle very long strings', () => {
            const longString = 'a'.repeat(10000);
            const repo = {
                id: 1,
                name: longString,
                full_name: longString,
                html_url: longString,
                description: longString,
                language: longString,
                stargazers_count: 0,
                forks_count: 0,
                updated_at: longString,
            };
            expect(repo.name).toBe(longString);
            expect(repo.full_name).toBe(longString);
            expect(repo.html_url).toBe(longString);
            expect(repo.description).toBe(longString);
            expect(repo.language).toBe(longString);
            expect(repo.updated_at).toBe(longString);
        });
    });
});
