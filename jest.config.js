/** @type {import('jest').Config} */
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/src'],
  testMatch: ['**/*.test.ts'],
  transform: {
    '^.+\\.tsx?$': ['ts-jest', { tsconfig: 'tsconfig.main.json' }]
  },
  moduleNameMapper: {
    '^electron$': '<rootDir>/src/__mocks__/electron.ts'
  }
};
