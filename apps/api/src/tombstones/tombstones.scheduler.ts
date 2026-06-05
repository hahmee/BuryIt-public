import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';

import { TombstonesService } from './tombstones.service';

@Injectable()
export class TombstonesScheduler {
  private readonly logger = new Logger(TombstonesScheduler.name);

  constructor(private readonly tombstonesService: TombstonesService) {}

  /**
   * 매 5분마다 hotScore 재계산
   *
   * 왜 5분?
   * - 실시간 업데이트 (toggleRespect/addComment)가 있지만
   * - 시간이 지나면 점수가 decay 되어야 함
   * - 5분은 충분히 짧으면서도 DB 부하가 크지 않음
   */
  @Cron(CronExpression.EVERY_5_MINUTES)
  async handleHotScoreRecalculation() {
    this.logger.log('Starting hotScore recalculation...');

    try {
      const count = await this.tombstonesService.recalculateAllHotScores();
      this.logger.log(`Finished hotScore recalculation: ${count} tombstones`);
    } catch (error) {
      this.logger.error('Failed to recalculate hotScores', error);
    }
  }
}
