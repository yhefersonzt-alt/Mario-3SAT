type RegisterTest = (name: string, test: () => void | Promise<void>) => void;

// Keep one suite runnable with Vitest and with Node when npm is unavailable.
export const test: RegisterTest = process.env.VITEST
  ? (await import('vitest')).test
  : (await import('node:test')).test;
