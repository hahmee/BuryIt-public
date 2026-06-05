import { EventEmitter } from 'node:events';
import type { SeedTombstone } from './data';

export type PubSubEvents = {
  tombstoneCreated: SeedTombstone;
  tombstoneAscended: {
    id: string;
    title: string;
    location: SeedTombstone['location'];
  };
};

class TypedPubSub {
  private emitter = new EventEmitter();

  constructor() {
    this.emitter.setMaxListeners(10_000);
  }

  publish<K extends keyof PubSubEvents>(
    event: K,
    payload: PubSubEvents[K]
  ): void {
    this.emitter.emit(event, payload);
  }

  asyncIterator<K extends keyof PubSubEvents>(
    event: K
  ): AsyncIterableIterator<PubSubEvents[K]> {
    const emitter = this.emitter;
    const queue: PubSubEvents[K][] = [];
    const waiters: Array<(v: IteratorResult<PubSubEvents[K]>) => void> = [];
    let done = false;

    const handler = (payload: PubSubEvents[K]) => {
      const waiter = waiters.shift();
      if (waiter) waiter({ value: payload, done: false });
      else queue.push(payload);
    };
    emitter.on(event, handler);

    return {
      next() {
        if (done)
          return Promise.resolve({ value: undefined as never, done: true });
        const buffered = queue.shift();
        if (buffered !== undefined)
          return Promise.resolve({ value: buffered, done: false });
        return new Promise<IteratorResult<PubSubEvents[K]>>((resolve) =>
          waiters.push(resolve)
        );
      },
      return() {
        done = true;
        emitter.off(event, handler);
        for (const w of waiters) w({ value: undefined as never, done: true });
        return Promise.resolve({ value: undefined as never, done: true });
      },
      throw(err: unknown) {
        done = true;
        emitter.off(event, handler);
        return Promise.reject(err);
      },
      [Symbol.asyncIterator]() {
        return this;
      }
    };
  }
}

export const pubsub = new TypedPubSub();
