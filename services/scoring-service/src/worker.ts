import mongoose from "mongoose";
import { createMQ, computePopularity, Repo, ScoredRepo } from "@app/common";

const RABBIT_URL = process.env.RABBIT_URL || "amqp://localhost:5672";
const MONGO_URL = process.env.MONGO_URL || "mongodb://localhost:27017/repos";

const RepoSchema = new mongoose.Schema<ScoredRepo>(
  { id: { type: Number, unique: true } },
  { strict: false }
);
const RepoModel = mongoose.model<ScoredRepo>("Repo", RepoSchema);

(async () => {
  await mongoose.connect(MONGO_URL);
  const { ch } = await createMQ(RABBIT_URL);
  await ch.assertExchange("repos.fetched", "fanout", { durable: true });
  const q = await ch.assertQueue("scoring.repos.fetched", { durable: true });
  await ch.bindQueue(q.queue, "repos.fetched", "");

  console.log("scoring-service waiting for repos.fetched events...");
  ch.consume(q.queue, async (msg) => {
    if (!msg) return;
    try {
      const payload = JSON.parse(msg.content.toString());
      console.log("recompute popularity for recent batch:", payload);
      const docs = await RepoModel.find({
        popularity_score: { $exists: false },
      }).limit(500);
      for (const r of docs) {
        r.popularity_score = computePopularity(r as unknown as Repo);
        await r.save();
      }
    } catch (e) {
      console.error("scoring-service error:", e);
    } finally {
      ch.ack(msg);
    }
  });
})();
