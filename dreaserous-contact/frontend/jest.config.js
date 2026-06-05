module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/__tests__'],
  transform: {
    '^.+\\.tsx?$': ['ts-jest', { diagnostics: false }],
  },
  moduleNameMapper: {
    '^@angular/core$': '<rootDir>/__mocks__/@angular/core.ts',
    '^@angular/common/http$': '<rootDir>/__mocks__/@angular/common/http.ts',
    '^@angular/forms$': '<rootDir>/__mocks__/@angular/forms.ts',
    '^rxjs$': '<rootDir>/__mocks__/rxjs.ts',
  },
};
