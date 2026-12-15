// Test setup file for vitest
import '@testing-library/jest-dom/vitest';

// jsdom does not implement matchMedia; provide a minimal mock so
// useReducedMotion works in tests.
(window as unknown as { matchMedia?: unknown }).matchMedia = () => ({
  matches: false,
  media: '',
  addEventListener: () => {},
  removeEventListener: () => {},
  dispatchEvent: () => false,
});
