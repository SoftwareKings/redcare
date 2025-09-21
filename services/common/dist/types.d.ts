export interface Repo {
    id: number;
    name: string;
    full_name: string;
    html_url: string;
    description: string | null;
    language: string | null;
    stargazers_count: number;
    forks_count: number;
    updated_at: string;
}
export interface ScoredRepo extends Repo {
    popularity_score: number;
}
export interface SearchRequestPayload {
    query: string;
    createdAfter?: string;
    language?: string;
    requestId: string;
}
