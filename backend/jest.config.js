/** @type {import('jest').Config} */
module.exports = {
  preset: "ts-jest",
  testEnvironment: "node",
  roots: ["<rootDir>/tests"],
  clearMocks: true,
  // Tests talk to a remote database, so allow more than Jest's 5s default
  testTimeout: 30000,
};