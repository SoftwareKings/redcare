import axios from "axios";

export async function searchGithubRepos(
  query: string,
  page = 1,
  per_page = 50
) {
  const url = "https://api.github.com/search/repositories";
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    'X-GitHub-Api-Version': '2022-11-28'
  };
  const { data } = await axios.get(url, {
    params: { q: query, sort: "stars", order: "desc", page, per_page },
    headers,
    timeout: 15000,
  });
  return data as { total_count: number; items: any[] };
}
