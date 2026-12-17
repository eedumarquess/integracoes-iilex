import { QueueOptions } from 'bullmq';

export const redisConfig: QueueOptions = {
  connection: {
    host: process.env.REDIS_HOST,
    port: Number(process.env.REDIS_PORT) || 6379,
  },
}; 