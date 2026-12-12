const path = require('path');

const backendRootDirectory = path.resolve(__dirname, '../backend');

/** @type {import('jest').Config} */
module.exports = {
  rootDir: '..',
  roots: ['<rootDir>/tests'],
  testMatch: ['**/*.spec.ts'],
  testEnvironment: 'node',
  moduleFileExtensions: ['ts', 'js', 'json'],
  moduleDirectories: ['node_modules', '<rootDir>/backend/node_modules'],
  transform: {
    '^.+\\.ts$': [
      '<rootDir>/backend/node_modules/ts-jest',
      {
        tsconfig: {
          module: 'commonjs',
          target: 'ES2022',
          strict: true,
          esModuleInterop: true,
          emitDecoratorMetadata: true,
          experimentalDecorators: true,
          skipLibCheck: true,
          baseUrl: backendRootDirectory,
          paths: {
            '*': ['node_modules/*'],
          },
        },
      },
    ],
  },
};
