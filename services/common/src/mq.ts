import * as amqplib from "amqplib";
import { ChannelModel, Options } from "amqplib";
import { Channel } from "amqplib";

export interface MQ {
  conn: ChannelModel;
  ch: Channel;
}

export async function createMQ(url: string): Promise<MQ> {
  const conn = await amqplib.connect(url);
  const ch = await conn.createChannel();
  return { conn, ch };
}

export async function assertFanout(ch: Channel, exchange: string) {
  await ch.assertExchange(exchange, "fanout", { durable: true });
}

export async function publishJSON(
  ch: Channel,
  exchange: string,
  msg: unknown,
  options?: Options.Publish
) {
  const buf = Buffer.from(JSON.stringify(msg));
  ch.publish(exchange, "", buf, {
    contentType: "application/json",
    persistent: true,
    ...(options || {}),
  });
}
