import { Injectable, Logger, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from 'nestjs-prisma';
import { Resend } from 'resend';
import { CreateReportInput, ReportReason } from './dto/create-report.input';

const REASON_LABELS: Record<ReportReason, string> = {
  [ReportReason.HARASSMENT]: '🚫 Harassment / Targeting',
  [ReportReason.SPAM]: '📢 Spam / Advertising',
  [ReportReason.FALSE_INFO]: '❌ False Information',
  [ReportReason.INAPPROPRIATE]: '🔞 Inappropriate Content',
  [ReportReason.PRIVACY]: '🔒 Privacy Violation',
  [ReportReason.OTHER]: '📝 Other',
};

@Injectable()
export class ReportsService {
  private readonly logger = new Logger(ReportsService.name);
  private readonly resend: Resend;

  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
  ) {
    const resendApiKey = this.configService.get<string>('RESEND_API_KEY') || '';
    this.resend = new Resend(resendApiKey);
  }

  async createReport(userId: string, input: CreateReportInput) {
    const { tombstoneId, reason, description } = input;

    // 1) 콘텐츠 존재 확인
    const tombstone = await this.prisma.tombstone.findUnique({
      where: { id: tombstoneId },
      include: { author: true },
    });

    if (!tombstone) {
      throw new BadRequestException('Content not found');
    }

    // 2) 본인 콘텐츠 신고 방지
    if (tombstone.authorId === userId) {
      throw new BadRequestException('You cannot report your own content');
    }

    // 3) 중복 신고 확인
    const existingReport = await this.prisma.report.findUnique({
      where: {
        reporterId_tombstoneId: {
          reporterId: userId,
          tombstoneId,
        },
      },
    });

    if (existingReport) {
      throw new BadRequestException('You have already reported this content');
    }

    // 4) 신고 생성 + reportCount 증가
    const [report] = await this.prisma.$transaction([
      this.prisma.report.create({
        data: {
          reporterId: userId,
          tombstoneId,
          reason,
          description,
        },
      }),
      this.prisma.tombstone.update({
        where: { id: tombstoneId },
        data: { reportCount: { increment: 1 } },
      }),
    ]);

    // 5) 신고자 정보 조회
    const reporter = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { nickname: true },
    });

    // 6) 관리자 이메일 알림
    await this.sendReportNotification({
      tombstoneId,
      tombstoneTitle: tombstone.title,
      tombstoneStory: tombstone.story,
      reason,
      reasonLabel: REASON_LABELS[reason],
      description,
      reporterNickname: reporter?.nickname || 'Unknown',
    });

    this.logger.log(
      `Report created: ${report.id} for tombstone ${tombstoneId}`,
    );

    return { success: true, message: 'Report submitted successfully' };
  }

  private async sendReportNotification(data: {
    tombstoneId: string;
    tombstoneTitle: string;
    tombstoneStory: string;
    reason: ReportReason;
    reasonLabel: string;
    description?: string;
    reporterNickname: string;
  }) {
    const adminEmail = this.configService.get<string>('ADMIN_EMAIL');
    const fromEmail =
      this.configService.get<string>('RESEND_FROM_EMAIL') ||
      'BuryIt <noreply@buryit.com>';
    const frontendUrl =
      this.configService.get<string>('FRONTEND_URL') || 'http://localhost:3001';

    if (!adminEmail) {
      this.logger.warn('ADMIN_EMAIL not set, skipping report notification');
      return;
    }

    const contentUrl = `${frontendUrl}/feed/${data.tombstoneId}`;

    try {
      await this.resend.emails.send({
        from: fromEmail,
        to: adminEmail,
        subject: `🚨 New Report: ${data.tombstoneTitle.substring(0, 30)}...`,
        html: `
          <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
            <h2 style="color: #ef4444; margin-bottom: 20px;">🚨 New Report on BuryIt</h2>

            <div style="background: #f9fafb; border-radius: 8px; padding: 16px; margin-bottom: 20px;">
              <h3 style="margin: 0 0 8px 0; color: #1f2937;">Reported Content</h3>
              <p style="margin: 0 0 4px 0; font-weight: 600; color: #374151;">${
                data.tombstoneTitle
              }</p>
              <p style="margin: 0; color: #6b7280; font-size: 14px;">${data.tombstoneStory.substring(
                0,
                200,
              )}${data.tombstoneStory.length > 200 ? '...' : ''}</p>
            </div>

            <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
              <tr>
                <td style="padding: 8px 0; color: #6b7280; width: 120px;">Reason:</td>
                <td style="padding: 8px 0; font-weight: 600;">${
                  data.reasonLabel
                }</td>
              </tr>
              ${
                data.description
                  ? `
              <tr>
                <td style="padding: 8px 0; color: #6b7280; vertical-align: top;">Description:</td>
                <td style="padding: 8px 0;">${data.description}</td>
              </tr>
              `
                  : ''
              }
              <tr>
                <td style="padding: 8px 0; color: #6b7280;">Reported by:</td>
                <td style="padding: 8px 0;">${data.reporterNickname}</td>
              </tr>
            </table>

            <div style="margin-top: 24px;">
              <a href="${contentUrl}"
                 style="display: inline-block; background: #3b82f6; color: white; padding: 12px 24px; border-radius: 6px; text-decoration: none; margin-right: 8px;">
                View Content
              </a>
            </div>

            <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 24px 0;" />
            <p style="color: #9ca3af; font-size: 12px;">
              This is an automated notification from BuryIt.
            </p>
          </div>
        `,
      });

      this.logger.log(`Report notification sent to ${adminEmail}`);
    } catch (error) {
      this.logger.error('Failed to send report notification', error);
      // Don't throw - report was still created successfully
    }
  }
}
