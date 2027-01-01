import '@testing-library/jest-dom';

/* global jest */
// next/cache pulls in Next's server code, which jsdom can't load.
jest.mock('next/cache', () => ({
  unstable_cache: (callback: unknown) => callback,
}));
