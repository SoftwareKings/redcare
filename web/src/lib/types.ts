export type Repo = {
  id: number;
  full_name: string;
  html_url: string;
  stargazers_count: number;
  forks_count: number;
  updated_at: string;
  popularity_score: number;
};

export type SearchResponse = {
  requestId: string;
  query: string;
  total: number;
  page: number;
  per_page: number;
  total_pages: number;
  has_next: boolean;
  has_prev: boolean;
  items: Repo[];
};

