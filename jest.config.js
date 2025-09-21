module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  testMatch: [
    '<rootDir>/services/**/src/__tests__/**/*.test.ts',
    '<rootDir>/services/**/src/__tests__/*.test.ts'
  ],
  moduleFileExtensions: ['ts', 'js', 'json'],
  roots: ['<rootDir>/services'],
  setupFilesAfterEnv: ['<rootDir>/services/search-service/src/__tests__/setup.ts'],
  globals: {
    'ts-jest': {
      tsconfig: {
        esModuleInterop: true,
        allowSyntheticDefaultImports: true
      }
    }
  }
};