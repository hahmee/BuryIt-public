// src/app.module.ts
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { GraphQLModule } from '@nestjs/graphql';
import { ScheduleModule } from '@nestjs/schedule';
import { PrismaModule } from 'nestjs-prisma';

import config from './common/configs/config';
import { GqlConfigService } from './gql-config.service';

import { AppController } from './app.controller';
import { AppResolver } from './app.resolver';
import { AppService } from './app.service';

// 공통 모듈
import { PubSubModule } from './common/pubsub/pubsub.module';
import { RedisModule } from './redis';

// 도메인 모듈
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { TombstonesModule } from './tombstones/tombstones.module';
import { CommentsModule } from './comments/comments.module';
import { HashtagsModule } from './hashtags/hashtags.module';
import { PlacesModule } from './places/places.module';
import { StatsModule } from './stats/stats.module';
import { SearchModule } from './search/search.module';
import { UploadModule } from './upload/upload.module';
import { ConstellationsModule } from './constellations/constellations.module';
import { StarsModule } from './stars/stars.module';
import { ReportsModule } from './reports/reports.module';
import { EmbeddingModule } from './embedding';

@Module({
  imports: [
    // 환경변수/설정
    ConfigModule.forRoot({ isGlobal: true, load: [config] }),

    // Prisma 전역 등록
    PrismaModule.forRoot({
      isGlobal: true,
      prismaServiceOptions: {
        prismaOptions: {
          log:
            process.env.PRISMA_LOG_QUERIES === 'true'
              ? ['query', 'info', 'warn', 'error']
              : ['warn', 'error'],
        },
      },
    }),

    // 스케줄러 (Cron jobs)
    ScheduleModule.forRoot(),

    // GraphQL (Apollo Driver, 비동기 설정)
    GraphQLModule.forRootAsync<ApolloDriverConfig>({
      driver: ApolloDriver,
      useClass: GqlConfigService,
    }),

    // 공통 모듈
    RedisModule,
    PubSubModule,

    // 도메인 모듈들
    AuthModule,
    UsersModule,
    TombstonesModule,
    CommentsModule,
    HashtagsModule,
    PlacesModule,
    StatsModule,
    SearchModule,
    UploadModule,
    ConstellationsModule,
    StarsModule,
    ReportsModule,
    EmbeddingModule,
  ],
  controllers: [AppController],
  providers: [AppService, AppResolver],
})
export class AppModule {}
