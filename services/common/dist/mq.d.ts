import { ChannelModel, Options } from "amqplib";
import { Channel } from "amqplib";
export interface MQ {
    conn: ChannelModel;
    ch: Channel;
}
export declare function createMQ(url: string): Promise<MQ>;
export declare function assertFanout(ch: Channel, exchange: string): Promise<void>;
export declare function publishJSON(ch: Channel, exchange: string, msg: unknown, options?: Options.Publish): Promise<void>;
