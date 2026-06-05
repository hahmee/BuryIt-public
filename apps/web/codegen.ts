import type { CodegenConfig } from '@graphql-codegen/cli';

const config: CodegenConfig = {
  // 백엔드 GraphQL 스키마 파일 (또는 실행 중인 서버 URL)
  schema: process.env.CODEGEN_SCHEMA_URL || '../api/src/schema.graphql',

  // GraphQL 쿼리/뮤테이션이 있는 파일들
  documents: ['src/**/*.tsx', 'src/**/*.ts', '!src/gql/**/*'],

  // 무시할 패턴
  ignoreNoDocuments: true,

  generates: {
    // 타입 + 훅 생성
    './src/gql/': {
      preset: 'client',
      presetConfig: {
        // fragment masking 비활성화 (더 단순하게)
        fragmentMasking: false
      },
      config: {
        // 스칼라 타입 매핑
        scalars: {
          DateTime: 'string',
          JSON: 'Record<string, unknown>',
          JWT: 'string'
        },
        // enum을 TypeScript enum 대신 union type으로
        enumsAsTypes: true,
        // 불필요한 __typename 제거
        skipTypename: true
      }
    }
  }
};

export default config;
