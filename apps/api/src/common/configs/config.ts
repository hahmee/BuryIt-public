import type { Config } from './config.interface';

const isProduction = process.env.NODE_ENV === 'production';

const config: Config = {
  nest: {
    port: 3000,
  },
  cors: {
    enabled: true,
    // 프로덕션: 환경변수에서 허용 origin 읽기, 개발: localhost 허용
    origins: process.env.CORS_ORIGINS
      ? process.env.CORS_ORIGINS.split(',')
      : ['http://localhost:3000', 'http://localhost:3001'],
  },
  swagger: {
    enabled: !isProduction, // 프로덕션에서 비활성화
    title: 'BuryIt API',
    description: 'BuryIt - Anonymous Social Platform for Sharing Failures',
    version: '1.0',
    path: 'api',
  },
  graphql: {
    playgroundEnabled: !isProduction, // 프로덕션에서 비활성화
    debug: !isProduction, // 프로덕션에서 비활성화
    schemaDestination: './src/schema.graphql',
    sortSchema: true,
  },
  security: {
    expiresIn: '15m',
    refreshIn: '30d',
    bcryptSaltOrRound: parseInt(process.env.BCRYPT_ROUNDS || '12', 10),
  },
};

export default (): Config => config;
