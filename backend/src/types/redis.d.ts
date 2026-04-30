import { Redis as IoRedis } from 'ioredis';

declare module 'ioredis' {
  interface Redis {
    eval(script: string, numKeys: number, ...args: (string | number)[]): Promise<any>;
  }
}
