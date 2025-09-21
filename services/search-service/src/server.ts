import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import { v4 as uuidv4 } from "uuid";
import {
  computePopularity,
  Repo,
  ScoredRepo,
  createMQ,
  assertFanout,
  publishJSON,
} from "@app/common";
import { searchGithubRepos } from "./github";
import { makeCache } from "./cache";

const PORT = Number(process.env.PORT || 4001);
const GITHUB_TOKEN = process.env.GITHUB_TOKEN;
const MONGO_URL = process.env.MONGO_URL || "mongodb://localhost:27017/repos";
const RABBIT_URL = process.env.RABBIT_URL || "amqp://localhost:5672";
const REDIS_URL = process.env.REDIS_URL || "redis://localhost:6379";

const RepoSchema = new mongoose.Schema<ScoredRepo>({
  id: { type: Number, unique: true },
  name: String,
  full_name: String,
  html_url: String,
  description: String,
  language: String,
  stargazers_count: Number,
  forks_count: Number,
  updated_at: String,
  popularity_score: Number,
});
const RepoModel = mongoose.model<ScoredRepo>("Repo", RepoSchema);

export { RepoModel };

(async () => {
  await mongoose.connect(MONGO_URL);
  const app = express();
  app.use(cors());
  app.use(express.json());

  const mq = await createMQ(RABBIT_URL);
  await assertFanout(mq.ch, "repos.fetched");
  await assertFanout(mq.ch, "repos.scored");

  const cache = makeCache(REDIS_URL);

  app.get("/health", (_req, res) => res.json({ ok: true }));

  app.get("/search", async (req, res) => {
    try {
      const {
        language,
        createdAfter,
        keywords = "",
        page = "1",
        per_page = "20",
      } = req.query as Record<string, string>;
      
      const pageNum = Math.max(1, parseInt(page, 10));
      const perPageNum = Math.min(100, Math.max(1, parseInt(per_page, 10)));
      
      const parts: string[] = [];
      if (keywords) parts.push(keywords);
      if (language) parts.push(`language:${language}`);
      if (createdAfter) parts.push(`created:>${createdAfter}`);
      const query = parts.join(" ");
      const cacheKey = `q:${query}:p:${pageNum}:pp:${perPageNum}`;

      const cached = await cache.get(cacheKey);
      if (cached) return res.json(cached);

      const requestId = uuidv4();
      const githubResponse = await searchGithubRepos(query, pageNum, perPageNum);
      await publishJSON(mq.ch, "repos.fetched", {
        requestId,
        query,
        count: githubResponse.total_count,
        page: pageNum,
        per_page: perPageNum,
      });

      const scoped: ScoredRepo[] = githubResponse.items.map((r: Repo) => ({
        ...r,
        popularity_score: computePopularity(r),
      }));
      const ops = scoped.map((doc) => ({
        updateOne: {
          filter: { id: doc.id },
          update: { $set: doc },
          upsert: true,
        },
      }));
      if (ops.length) await RepoModel.bulkWrite(ops);
      await publishJSON(mq.ch, "repos.scored", {
        requestId,
        count: scoped.length,
      });

      const totalPages = Math.ceil(githubResponse.total_count / perPageNum);
      const payload = {
        requestId,
        query,
        total: githubResponse.total_count,
        page: pageNum,
        per_page: perPageNum,
        total_pages: totalPages,
        has_next: pageNum < totalPages,
        has_prev: pageNum > 1,
        items: scoped,
      };
      await cache.set(cacheKey, payload);

      res.json(payload);
    } catch (e: any) {
      const msg =
        e?.response?.status === 403
          ? "GitHub rate limit hit. Try again later."
          : e.message || "Internal error";
      console.error(e);
      res.status(500).json({ error: msg });
    }
  });

  app.listen(PORT, () => console.log(`search-service listening on ${PORT}`));
})();
