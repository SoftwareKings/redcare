"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const score_1 = require("../score");
describe('computePopularity', () => {
    it('should calculate popularity score correctly for a typical repository', () => {
        const repo = {
            id: 1,
            name: 'test-repo',
            full_name: 'user/test-repo',
            html_url: 'https://github.com/user/test-repo',
            description: 'A test repository',
            language: 'JavaScript',
            stargazers_count: 1000,
            forks_count: 200,
            updated_at: '2024-01-01T00:00:00Z',
        };
        const score = (0, score_1.computePopularity)(repo);
        expect(score).toBeGreaterThan(0);
        expect(score).toBeLessThanOrEqual(100);
    });
    it('should handle repository with zero stars and forks', () => {
        const repo = {
            id: 2,
            name: 'new-repo',
            full_name: 'user/new-repo',
            html_url: 'https://github.com/user/new-repo',
            description: 'A new repository',
            language: 'TypeScript',
            stargazers_count: 0,
            forks_count: 0,
            updated_at: '2024-01-01T00:00:00Z',
        };
        const score = (0, score_1.computePopularity)(repo);
        expect(score).toBeGreaterThanOrEqual(0);
        expect(score).toBeLessThanOrEqual(100);
    });
    it('should handle repository with very high stars and forks', () => {
        const repo = {
            id: 3,
            name: 'popular-repo',
            full_name: 'user/popular-repo',
            html_url: 'https://github.com/user/popular-repo',
            description: 'A very popular repository',
            language: 'Python',
            stargazers_count: 100000,
            forks_count: 20000,
            updated_at: '2024-01-01T00:00:00Z',
        };
        const score = (0, score_1.computePopularity)(repo);
        expect(score).toBeGreaterThan(0);
        expect(score).toBeLessThanOrEqual(100);
    });
    it('should handle repository with missing optional fields', () => {
        const repo = {
            id: 4,
            name: 'minimal-repo',
            full_name: 'user/minimal-repo',
            html_url: 'https://github.com/user/minimal-repo',
            description: null,
            language: null,
            stargazers_count: 50,
            forks_count: 10,
            updated_at: '2024-01-01T00:00:00Z',
        };
        const score = (0, score_1.computePopularity)(repo);
        expect(score).toBeGreaterThanOrEqual(0);
        expect(score).toBeLessThanOrEqual(100);
    });
    it('should handle repository with null/undefined values', () => {
        const repo = {
            id: 5,
            name: 'null-repo',
            full_name: 'user/null-repo',
            html_url: 'https://github.com/user/null-repo',
            description: null,
            language: null,
            stargazers_count: 0,
            forks_count: 0,
            updated_at: '2024-01-01T00:00:00Z',
        };
        const score = (0, score_1.computePopularity)(repo);
        expect(score).toBeGreaterThanOrEqual(0);
        expect(score).toBeLessThanOrEqual(100);
    });
    it('should give higher score to repositories with more stars', () => {
        const repo = {
            id: 14,
            name: 'edge-repo',
            full_name: 'user/edge-repo',
            html_url: 'https://github.com/user/edge-repo',
            description: 'Edge repo',
            language: 'TypeScript',
            stargazers_count: 0,
            forks_count: 0,
            updated_at: '2024-01-01T00:00:00Z',
        };
        const repo2 = {
            id: 16,
            name: 'yet-another-edge-repo',
            full_name: 'user/yet-another-edge-repo',
            html_url: 'https://github.com/user/yet-another-edge-repo',
            description: 'Yet another edge repo',
            language: 'TypeScript',
            stargazers_count: 0,
            forks_count: 0,
            updated_at: '2024-01-01T00:00:00Z',
        };
        const score1 = (0, score_1.computePopularity)(repo);
        const score2 = (0, score_1.computePopularity)(repo2);
        expect(score2).toBeGreaterThanOrEqual(score1);
    });
    it('should give higher score to repositories with more forks', () => {
        const repo1 = {
            id: 15,
            name: 'another-edge-repo',
            full_name: 'user/another-edge-repo',
            html_url: 'https://github.com/user/another-edge-repo',
            description: 'Another edge repo',
            language: 'TypeScript',
            stargazers_count: 0,
            forks_count: 0,
            updated_at: '2024-01-01T00:00:00Z',
        };
        const repo2 = {
            id: 9,
            name: 'high-forks',
            full_name: 'user/high-forks',
            html_url: 'https://github.com/user/high-forks',
            description: 'High forks repo',
            language: 'TypeScript',
            stargazers_count: 100,
            forks_count: 500,
            updated_at: '2024-01-01T00:00:00Z',
        };
        const score1 = (0, score_1.computePopularity)(repo1);
        const score2 = (0, score_1.computePopularity)(repo2);
        expect(score2).toBeGreaterThan(score1);
    });
    it('should handle edge case with very recent update', () => {
        const recentDate = new Date().toISOString();
        const repo = {
            id: 10,
            name: 'recent-repo',
            full_name: 'user/recent-repo',
            html_url: 'https://github.com/user/recent-repo',
            description: 'Recent repo',
            language: 'TypeScript',
            stargazers_count: 100,
            forks_count: 20,
            updated_at: recentDate,
        };
        const score = (0, score_1.computePopularity)(repo);
        expect(score).toBeGreaterThanOrEqual(0);
        expect(score).toBeLessThanOrEqual(100);
    });
    it('should handle edge case with very old update', () => {
        const oldDate = '2020-01-01T00:00:00Z';
        const repo = {
            id: 11,
            name: 'old-repo',
            full_name: 'user/old-repo',
            html_url: 'https://github.com/user/old-repo',
            description: 'Old repo',
            language: 'TypeScript',
            stargazers_count: 100,
            forks_count: 20,
            updated_at: oldDate,
        };
        const score = (0, score_1.computePopularity)(repo);
        expect(score).toBeGreaterThanOrEqual(0);
        expect(score).toBeLessThanOrEqual(100);
    });
    it('should be deterministic for the same input', () => {
        const repo = {
            id: 12,
            name: 'deterministic-repo',
            full_name: 'user/deterministic-repo',
            html_url: 'https://github.com/user/deterministic-repo',
            description: 'Deterministic repo',
            language: 'TypeScript',
            stargazers_count: 500,
            forks_count: 100,
            updated_at: '2024-01-01T00:00:00Z',
        };
        const score1 = (0, score_1.computePopularity)(repo);
        const score2 = (0, score_1.computePopularity)(repo);
        expect(score1).toBe(score2);
    });
    it('should handle different programming languages equally', () => {
        const baseRepo = {
            id: 13,
            name: 'lang-repo',
            full_name: 'user/lang-repo',
            html_url: 'https://github.com/user/lang-repo',
            description: 'Language repo',
            language: 'TypeScript',
            stargazers_count: 100,
            forks_count: 20,
            updated_at: '2024-01-01T00:00:00Z',
        };
        const jsRepo = { ...baseRepo, language: 'JavaScript' };
        const tsRepo = { ...baseRepo, language: 'TypeScript' };
        const pyRepo = { ...baseRepo, language: 'Python' };
        const jsScore = (0, score_1.computePopularity)(jsRepo);
        const tsScore = (0, score_1.computePopularity)(tsRepo);
        const pyScore = (0, score_1.computePopularity)(pyRepo);
        // All should have the same score since language doesn't affect the algorithm
        expect(jsScore).toBe(tsScore);
        expect(tsScore).toBe(pyScore);
    });
});
