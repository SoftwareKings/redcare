import Redis from "ioredis";

const TTL_SECONDS = 60; // tune as needed
export function makeCache(url: string) {
  const client = new Redis(url);
  return {
    async get(key: string) {
      const val = await client.get(key);
      return val ? JSON.parse(val) : null;
    },
    async set(key: string, value: unknown) {
      await client.set(key, JSON.stringify(value), "EX", TTL_SECONDS);
    },
  };
}
