import { Kafka, Producer, Consumer, logLevel } from 'kafkajs';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../../../..', '.env') });

// ── Kafka topics ─────────────────────────────────────────────
export const TOPICS = {
  ASSESSMENT_COMPLETED: 'assessment.completed',
  CRI_SCORE_UPDATED: 'cri.score.updated',
  USER_NOTIFICATION: 'user.notification',
} as const;

export type KafkaTopic = (typeof TOPICS)[keyof typeof TOPICS];

// ── Client ───────────────────────────────────────────────────
const broker = process.env.UPSTASH_KAFKA_BROKER || '';
const username = process.env.UPSTASH_KAFKA_USERNAME || '';
const password = process.env.UPSTASH_KAFKA_PASSWORD || '';

if (!broker) {
  console.warn('⚠️  UPSTASH_KAFKA_BROKER missing — Kafka features disabled');
}

export const kafka = new Kafka({
  clientId: 'skillevaluate-server',
  brokers: broker ? [broker] : ['localhost:9092'],
  ssl: !!broker,
  sasl: broker
    ? { mechanism: 'scram-sha-256', username, password }
    : undefined,
  logLevel: logLevel.ERROR,
});

// ── Producer (singleton) ─────────────────────────────────────
let _producer: Producer | null = null;

export async function getProducer(): Promise<Producer> {
  if (!_producer) {
    _producer = kafka.producer();
    await _producer.connect();
  }
  return _producer;
}

export async function publishEvent(
  topic: KafkaTopic,
  payload: Record<string, unknown>
): Promise<void> {
  try {
    const producer = await getProducer();
    await producer.send({
      topic,
      messages: [{ value: JSON.stringify({ ...payload, ts: Date.now() }) }],
    });
  } catch (err) {
    console.error(`[Kafka] publish error on ${topic}:`, err);
  }
}

// ── Consumer factory ─────────────────────────────────────────
export function createConsumer(groupId: string, topics: KafkaTopic[]): Consumer {
  const consumer = kafka.consumer({ groupId });

  consumer.on('consumer.crash', ({ payload }) => {
    console.error('[Kafka] consumer crash:', payload.error?.message);
  });

  // Attach topics lazily — caller must call consumer.run()
  (consumer as any)._topics = topics;
  return consumer;
}

export async function connectConsumer(
  consumer: Consumer,
  topics: KafkaTopic[]
): Promise<void> {
  await consumer.connect();
  await consumer.subscribe({ topics, fromBeginning: false });
}
