module.exports = {
  preset: '@react-native/jest-preset',
  moduleNameMapper: {
    '\\.mp3$': '<rootDir>/__mocks__/fileMock.js',
    '^react-native-sound$': '<rootDir>/__mocks__/react-native-sound.js',
    '^react-native-vector-icons/(.*)$': '<rootDir>/__mocks__/react-native-vector-icons.js',
    '^react-native-vector-icons$': '<rootDir>/__mocks__/react-native-vector-icons.js',
  },
};
