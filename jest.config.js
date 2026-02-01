module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  clearMocks: true,
  roots: ['<rootDir>/src'],
  moduleNameMapper: {
    '^uuid$': '<rootDir>/src/__mock/uuid.ts',
  },
   setupFilesAfterEnv: ['<rootDir>/src/__test/jest.setup.ts'],
};
