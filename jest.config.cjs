module.exports = {
  preset: 'jest-expo',
  testMatch: ['<rootDir>/packages/**/*.test.{ts,tsx}', '<rootDir>/products/**/*.test.{ts,tsx}'],
  setupFiles: ['<rootDir>/jest.setup.cjs'],
};
