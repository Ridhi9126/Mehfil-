export default {
    testEnvironment: 'node',
    extensionsToTreatAsEsm: ['.js'],
    moduleNameMapping: {
        '^(\\.{1,2}/.*)\\.js$': '$1',
    },
    transform: {},
    testMatch: [
        '**/tests/**/*.test.js'
    ],
    collectCoverage: true,
    coverageDirectory: 'coverage',
    coverageReporters: [
        'text',
        'lcov',
        'html'
    ],
    collectCoverageFrom: [
        '**/*.js',
        '!**/node_modules/**',
        '!**/tests/**',
        '!**/coverage/**'
    ],
    testTimeout: 10000,
    verbose: true,
    forceExit: true,
    clearMocks: true,
    resetMocks: true,
    restoreMocks: true
};