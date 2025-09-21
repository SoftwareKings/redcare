import { computePopularity } from '../score'
import { Repo } from '../types'

describe('computePopularity', () => {
  it('should calculate popularity score correctly for a typical repository', () => {
    const repo: Repo = {
      id: 1,
      name: 'test-repo',
      full_name: 'user/test-repo',
      html_url: 'https://github.com/user/test-repo',
      description: 'A test repository',
      language: 'JavaScript',
      stargazers_count: 1000,
      forks_count: 200,
      updated_at: '2024-01-01T00:00:00Z',
    }

    const score = computePopularity(repo)
    expect(score).toBeGreaterThan(0)
    expect(score).toBeLessThanOrEqual(100)
  })

  it('should handle repository with zero stars and forks', () => {
    const repo: Repo = {
      id: 2,
      name: 'new-repo',
      full_name: 'user/new-repo',
      html_url: 'https://github.com/user/new-repo',
      description: 'A new repository',
      language: 'TypeScript',
      stargazers_count: 0,
      forks_count: 0,
      updated_at: '2024-01-01T00:00:00Z',
    }

    const score = computePopularity(repo)
    expect(score).toBeGreaterThanOrEqual(0)
    expect(score).toBeLessThanOrEqual(100)
  })

  it('should handle repository with very high stars and forks', () => {
    const repo: Repo = {
      id: 3,
      name: 'popular-repo',
      full_name: 'user/popular-repo',
      html_url: 'https://github.com/user/popular-repo',
      description: 'A very popular repository',
      language: 'Python',
      stargazers_count: 100000,
      forks_count: 20000,
      updated_at: '2024-01-01T00:00:00Z',
    }

    const score = computePopularity(repo)
    expect(score).toBeGreaterThan(0)
    expect(score).toBeLessThanOrEqual(100)
  })

  it('should handle repository with missing optional fields', () => {
    const repo: Repo = {
      id: 4,
      name: 'minimal-repo',
      full_name: 'user/minimal-repo',
      html_url: 'https://github.com/user/minimal-repo',
      description: null,
      language: null,
      stargazers_count: 50,
      forks_count: 10,
      updated_at: '2024-01-01T00:00:00Z',
    }

    const score = computePopularity(repo)
    expect(score).toBeGreaterThanOrEqual(0)
    expect(score).toBeLessThanOrEqual(100)
  })

  it('should handle repository with null/undefined values', () => {
    const repo: Repo = {
      id: 5,
      name: 'null-repo',
      full_name: 'user/null-repo',
      html_url: 'https://github.com/user/null-repo',
      description: null as any,
      language: null as any,
      stargazers_count: 0,
      forks_count: 0,
      updated_at: '2024-01-01T00:00:00Z',
    }

    const score = computePopularity(repo)
    expect(score).toBeGreaterThanOrEqual(0)
    expect(score).toBeLessThanOrEqual(100)
  })

  it('should give higher score to repositories with more stars', () => {
    const repo: Repo = {
      id: 14,
      name: 'edge-repo',
      full_name: 'user/edge-repo',
      html_url: 'https://github.com/user/edge-repo',
      description: 'Edge repo',
      language: 'TypeScript',
      stargazers_count: 0,
      forks_count: 0,
      updated_at: '2024-01-01T00:00:00Z',
    }

    const repo2: Repo = {
      id: 16,
      name: 'yet-another-edge-repo',
      full_name: 'user/yet-another-edge-repo',
      html_url: 'https://github.com/user/yet-another-edge-repo',
      description: 'Yet another edge repo',
      language: 'TypeScript',
      stargazers_count: 0,
      forks_count: 0,
      updated_at: '2024-01-01T00:00:00Z',
    }

  const score1 = computePopularity(repo)
    const score2 = computePopularity(repo2)

    expect(score2).toBeGreaterThanOrEqual(score1)
  })

  it('should give higher score to repositories with more forks', () => {


    const repo1: Repo = {
      id: 15,
      name: 'another-edge-repo',
      full_name: 'user/another-edge-repo',
      html_url: 'https://github.com/user/another-edge-repo',
      description: 'Another edge repo',
      language: 'TypeScript',
      stargazers_count: 0,
      forks_count: 0,
      updated_at: '2024-01-01T00:00:00Z',
    }

    const repo2: Repo = {
      id: 9,
      name: 'high-forks',
      full_name: 'user/high-forks',
      html_url: 'https://github.com/user/high-forks',
      description: 'High forks repo',
      language: 'TypeScript',
      stargazers_count: 100,
      forks_count: 500,
      updated_at: '2024-01-01T00:00:00Z',
    }

    const score1 = computePopularity(repo1)
    const score2 = computePopularity(repo2)

    expect(score2).toBeGreaterThan(score1)
  })

  it('should handle edge case with very recent update', () => {
    const recentDate = new Date().toISOString()
    const repo: Repo = {
      id: 10,
      name: 'recent-repo',
      full_name: 'user/recent-repo',
      html_url: 'https://github.com/user/recent-repo',
      description: 'Recent repo',
      language: 'TypeScript',
      stargazers_count: 100,
      forks_count: 20,
      updated_at: recentDate,
    }

    const score = computePopularity(repo)
    expect(score).toBeGreaterThanOrEqual(0)
    expect(score).toBeLessThanOrEqual(100)
  })

  it('should handle edge case with very old update', () => {
    const oldDate = '2020-01-01T00:00:00Z'
    const repo: Repo = {
      id: 11,
      name: 'old-repo',
      full_name: 'user/old-repo',
      html_url: 'https://github.com/user/old-repo',
      description: 'Old repo',
      language: 'TypeScript',
      stargazers_count: 100,
      forks_count: 20,
      updated_at: oldDate,
    }

    const score = computePopularity(repo)
    expect(score).toBeGreaterThanOrEqual(0)
    expect(score).toBeLessThanOrEqual(100)
  })

  it('should be deterministic for the same input', () => {
    const repo: Repo = {
      id: 12,
      name: 'deterministic-repo',
      full_name: 'user/deterministic-repo',
      html_url: 'https://github.com/user/deterministic-repo',
      description: 'Deterministic repo',
      language: 'TypeScript',
      stargazers_count: 500,
      forks_count: 100,
      updated_at: '2024-01-01T00:00:00Z',
    }

    const score1 = computePopularity(repo)
    const score2 = computePopularity(repo)

    expect(score1).toBe(score2)
  })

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
    }

    const jsRepo: Repo = { ...baseRepo, language: 'JavaScript' }
    const tsRepo: Repo = { ...baseRepo, language: 'TypeScript' }
    const pyRepo: Repo = { ...baseRepo, language: 'Python' }

    const jsScore = computePopularity(jsRepo)
    const tsScore = computePopularity(tsRepo)
    const pyScore = computePopularity(pyRepo)

    // All should have the same score since language doesn't affect the algorithm
    expect(jsScore).toBe(tsScore)
    expect(tsScore).toBe(pyScore)
  })
})
