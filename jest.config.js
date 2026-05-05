module.exports = {
  preset: '@react-native/jest-preset',
  testPathIgnorePatterns: ['/node_modules/', '/mothers/'],
  transformIgnorePatterns: [
    'node_modules/(?!(@react-native|react-native|immer|@reduxjs/toolkit|uuid)/)',
  ],
};
