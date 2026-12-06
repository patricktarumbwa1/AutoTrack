export default {
  testEnvironment: 'node',
  // Each suite starts an in-memory MongoDB in beforeAll; under parallel load that can exceed
  // Jest's 5 s default. testTimeout also applies to hooks.
  testTimeout: 30000,
  transform: {},
  testMatch: ['<rootDir>/tests/**/*.test.js'],
  setupFiles: ['<rootDir>/tests/helpers/setupEnv.js'],
  collectCoverageFrom: ['src/**/*.js', '!src/server.js'],
};
