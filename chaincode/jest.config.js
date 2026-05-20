module.exports = {
    testEnvironment: 'node',
    coverageDirectory: 'coverage',
    collectCoverageFrom: [
        'lib/**/*.js',
        '!**/node_modules/**'
    ],
    coverageThreshold: {
        global: {
            branches: 72,
            functions: 80,
            lines: 88,
            statements: 88
        }
    },
    testMatch: [
        '**/test/**/*.test.js'
    ],
    verbose: true
};
