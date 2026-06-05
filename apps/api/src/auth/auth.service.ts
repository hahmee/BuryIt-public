import { PrismaService } from 'nestjs-prisma';
import { Prisma, User } from '@prisma/client';
import {
  Injectable,
  Logger,
  BadRequestException,
  ConflictException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import * as jwt from 'jsonwebtoken';
import * as crypto from 'crypto';
import jwksRsa from 'jwks-rsa';
import { Resend } from 'resend';
import { PasswordService } from './password.service';
import { SignupInput } from './dto/signup.input';
import { Token } from './models/token.model';
import { SecurityConfig } from '../common/configs/config.interface';
import { SocialProvider } from './dto/social-login.input';
import { toSeconds } from '../common/utils/time.util';
import { generateAnonymousName } from '../common/utils/anonymous-name.util';

// DiceBear 스타일 옵션들 (묘지/다크 테마에 맞는 스타일들)
const AVATAR_STYLES = ['bottts', 'fun-emoji', 'thumbs', 'shapes'];

// Apple JWKS client for verifying id_token
const appleJwksClient = jwksRsa({
  jwksUri: 'https://appleid.apple.com/auth/keys',
  cache: true,
  cacheMaxAge: 86400000, // 24 hours
});

function generateRandomAvatarUrl(): string {
  const style = AVATAR_STYLES[Math.floor(Math.random() * AVATAR_STYLES.length)];
  const seed = Math.random().toString(36).substring(2, 15);
  return `https://api.dicebear.com/9.x/${style}/svg?seed=${seed}`;
}

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);
  private readonly resend: Resend;

  constructor(
    private readonly jwtService: JwtService,
    private readonly prisma: PrismaService,
    private readonly passwordService: PasswordService,
    private readonly configService: ConfigService,
  ) {
    const resendApiKey = this.configService.get<string>('RESEND_API_KEY') || '';
    this.resend = new Resend(resendApiKey);
  }

  async createUser(payload: SignupInput): Promise<Token> {
    const hashedPassword = await this.passwordService.hashPassword(
      payload.password,
    );

    try {
      const user = await this.prisma.user.create({
        data: {
          email: payload.email,
          password: hashedPassword,
          nickname: payload.nickname || generateAnonymousName(),
          avatarUrl: payload.avatarUrl || generateRandomAvatarUrl(),
          role: 'USER',
        },
      });

      return this.generateTokens({ userId: user.id });
    } catch (e) {
      if (
        e instanceof Prisma.PrismaClientKnownRequestError &&
        e.code === 'P2002'
      ) {
        throw new ConflictException(`Email ${payload.email} already used.`);
      }
      throw e;
    }
  }

  async login(email: string, password: string): Promise<Token> {
    const user = await this.prisma.user.findUnique({ where: { email } });

    // 사용자 열거 공격 방지: 동일한 에러 메시지 사용
    const invalidCredentialsError = new BadRequestException(
      '이메일 또는 비밀번호가 올바르지 않습니다.',
    );

    if (!user) {
      this.logger.warn(`Login attempt with non-existent email: ${email}`);
      throw invalidCredentialsError;
    }

    const passwordValid = await this.passwordService.validatePassword(
      password,
      user.password,
    );
    if (!passwordValid) {
      this.logger.warn(`Invalid password attempt for user: ${user.id}`);
      throw invalidCredentialsError;
    }

    return this.generateTokens({ userId: user.id });
  }

  async socialLoginWithGitHub(ghAccessToken: string) {
    // 1) GitHub 프로필
    const ghUser = await fetch('https://api.github.com/user', {
      headers: {
        Authorization: `Bearer ${ghAccessToken}`,
        'User-Agent': 'app',
      },
    }).then((r) => r.json());

    if (!ghUser?.id) throw new BadRequestException('GitHub user fetch failed');

    // 2) 이메일(스코프: user:email 필요)
    let email: string | null = null;
    try {
      const emails = await fetch('https://api.github.com/user/emails', {
        headers: {
          Authorization: `Bearer ${ghAccessToken}`,
          'User-Agent': 'app',
        },
      }).then((r) => r.json());

      if (Array.isArray(emails) && emails.length) {
        const primary = emails.find((e: any) => e.primary && e.verified);
        email = primary?.email ?? emails[0]?.email ?? null;
      }
    } catch (error) {
      this.logger.warn(
        `GitHub email fetch failed for user: ${
          error instanceof Error ? error.message : 'Unknown error'
        }`,
      );
    }

    const provider = SocialProvider.GITHUB;
    const providerUserId = String(ghUser.id);
    const name = ghUser.name ?? ghUser.login ?? null;
    const avatarUrl = ghUser.avatar_url ?? null;

    // 3) 소셜 계정 존재 여부 (기존 계정 연결 or 신규 생성)
    const existingAccount = await this.prisma.socialAccount.findUnique({
      where: { provider_providerUserId: { provider, providerUserId } },
    });

    let user: User;

    if (existingAccount) {
      // 3-1) 이미 연동된 사용자 - 프로필 최신화 (nickname은 유지)
      user = await this.prisma.user.findUniqueOrThrow({
        where: { id: existingAccount.userId },
      });

      user = await this.prisma.user.update({
        where: { id: user.id },
        data: {
          name: name ?? user.name ?? undefined, // 실제 이름 업데이트
          avatarUrl: avatarUrl ?? undefined,
        },
      });
    } else {
      // 3-2) 아직 연동 없음 → 이메일로 기존 사용자 찾기
      const existingUser = email
        ? await this.prisma.user.findUnique({ where: { email } })
        : null;

      if (existingUser) {
        // 기존 유저와 소셜계정 연결 (nickname은 유지)
        user = await this.prisma.user.update({
          where: { id: existingUser.id },
          data: {
            name: name ?? existingUser.name ?? undefined,
            avatarUrl: avatarUrl ?? undefined,
            accounts: {
              create: { provider, providerUserId },
            },
          },
        });
      } else {
        // 완전 신규: User + SocialAccount 동시 생성
        user = await this.prisma.user.create({
          data: {
            email, // null 가능
            name, // 실제 이름 (비공개)
            nickname: generateAnonymousName(), // 공개 닉네임 (랜덤)
            avatarUrl: avatarUrl ?? generateRandomAvatarUrl(), // GitHub 아바타 없으면 랜덤
            role: 'USER',
            accounts: {
              create: { provider, providerUserId },
            },
          },
        });
      }
    }

    // 4) SocialAccount upsert (여기서 oauth 액세스 토큰을 저장)
    await this.prisma.socialAccount.upsert({
      where: { provider_providerUserId: { provider, providerUserId } },
      create: {
        provider,
        providerUserId,
        userId: user.id,
        accessToken: ghAccessToken,
        tokenType: 'bearer',
        // scope는 OAuth 교환 응답에서 함께 받으면 저장. (여기선 unknown)
        refreshedAt: new Date(),
        // expiresAt: null // GitHub OAuth App 토큰은 보통 만료 없음
      },
      update: {
        userId: user.id,
        accessToken: ghAccessToken, // 재로그인 시 갱신
        refreshedAt: new Date(),
      },
    });

    // 5) 우리 서비스용 JWT 발급
    const tokens = this.generateTokens({ userId: user.id });
    return { ...tokens, user };
  }

  async socialLoginWithGoogle(googleAccessToken: string) {
    // 1) Google 프로필 조회
    const googleUser = await fetch(
      'https://www.googleapis.com/oauth2/v2/userinfo',
      {
        headers: {
          Authorization: `Bearer ${googleAccessToken}`,
        },
      },
    ).then((r) => r.json());

    if (!googleUser?.id) {
      throw new BadRequestException('Google user fetch failed');
    }

    const provider = SocialProvider.GOOGLE;
    const providerUserId = String(googleUser.id);
    const email: string | null = googleUser.verified_email
      ? googleUser.email
      : null;
    const name = googleUser.name ?? null;
    const avatarUrl = googleUser.picture ?? null;

    // 2) 소셜 계정 존재 여부 (기존 계정 연결 or 신규 생성)
    const existingAccount = await this.prisma.socialAccount.findUnique({
      where: { provider_providerUserId: { provider, providerUserId } },
    });

    let user: User;

    if (existingAccount) {
      // 2-1) 이미 연동된 사용자 - 프로필 최신화 (nickname은 유지)
      user = await this.prisma.user.findUniqueOrThrow({
        where: { id: existingAccount.userId },
      });

      user = await this.prisma.user.update({
        where: { id: user.id },
        data: {
          name: name ?? user.name ?? undefined,
          avatarUrl: avatarUrl ?? undefined,
        },
      });
    } else {
      // 2-2) 아직 연동 없음 → 이메일로 기존 사용자 찾기
      const existingUser = email
        ? await this.prisma.user.findUnique({ where: { email } })
        : null;

      if (existingUser) {
        // 기존 유저와 소셜계정 연결 (nickname은 유지)
        user = await this.prisma.user.update({
          where: { id: existingUser.id },
          data: {
            name: name ?? existingUser.name ?? undefined,
            avatarUrl: avatarUrl ?? undefined,
            accounts: {
              create: { provider, providerUserId },
            },
          },
        });
      } else {
        // 완전 신규: User + SocialAccount 동시 생성
        user = await this.prisma.user.create({
          data: {
            email,
            name,
            nickname: generateAnonymousName(),
            avatarUrl: avatarUrl ?? generateRandomAvatarUrl(),
            role: 'USER',
            accounts: {
              create: { provider, providerUserId },
            },
          },
        });
      }
    }

    // 3) SocialAccount upsert (oauth 액세스 토큰 저장)
    await this.prisma.socialAccount.upsert({
      where: { provider_providerUserId: { provider, providerUserId } },
      create: {
        provider,
        providerUserId,
        userId: user.id,
        accessToken: googleAccessToken,
        tokenType: 'bearer',
        refreshedAt: new Date(),
      },
      update: {
        userId: user.id,
        accessToken: googleAccessToken,
        refreshedAt: new Date(),
      },
    });

    // 4) 우리 서비스용 JWT 발급
    const tokens = this.generateTokens({ userId: user.id });
    return { ...tokens, user };
  }

  async socialLoginWithApple(idToken: string) {
    // 1) Apple id_token 검증
    const decoded = jwt.decode(idToken, { complete: true });
    if (!decoded || typeof decoded === 'string') {
      throw new BadRequestException('Invalid Apple id_token');
    }

    const kid = decoded.header.kid;
    let signingKey: string;

    try {
      const key = await appleJwksClient.getSigningKey(kid);
      signingKey = key.getPublicKey();
    } catch {
      throw new BadRequestException('Failed to get Apple signing key');
    }

    let payload: jwt.JwtPayload;
    try {
      payload = jwt.verify(idToken, signingKey, {
        algorithms: ['RS256'],
        issuer: 'https://appleid.apple.com',
        audience: this.configService.get<string>('APPLE_CLIENT_ID'),
      }) as jwt.JwtPayload;
    } catch {
      throw new BadRequestException('Apple id_token verification failed');
    }

    const provider = SocialProvider.APPLE;
    const providerUserId = payload.sub!;
    const email: string | null = payload.email ?? null;
    // Apple only sends name on first authorization
    // It comes from the frontend as a separate parameter if needed

    // 2) 소셜 계정 존재 여부
    const existingAccount = await this.prisma.socialAccount.findUnique({
      where: { provider_providerUserId: { provider, providerUserId } },
    });

    let user: User;

    if (existingAccount) {
      user = await this.prisma.user.findUniqueOrThrow({
        where: { id: existingAccount.userId },
      });
    } else {
      // 이메일로 기존 사용자 찾기
      const existingUser = email
        ? await this.prisma.user.findUnique({ where: { email } })
        : null;

      if (existingUser) {
        user = await this.prisma.user.update({
          where: { id: existingUser.id },
          data: {
            accounts: {
              create: { provider, providerUserId },
            },
          },
        });
      } else {
        // 완전 신규
        user = await this.prisma.user.create({
          data: {
            email,
            nickname: generateAnonymousName(),
            avatarUrl: generateRandomAvatarUrl(),
            role: 'USER',
            accounts: {
              create: { provider, providerUserId },
            },
          },
        });
      }
    }

    // 3) SocialAccount upsert
    await this.prisma.socialAccount.upsert({
      where: { provider_providerUserId: { provider, providerUserId } },
      create: {
        provider,
        providerUserId,
        userId: user.id,
        refreshedAt: new Date(),
      },
      update: {
        userId: user.id,
        refreshedAt: new Date(),
      },
    });

    // 4) 우리 서비스용 JWT 발급
    const tokens = this.generateTokens({ userId: user.id });
    return { ...tokens, user };
  }

  validateUser(userId: string): Promise<User> {
    return this.prisma.user.findUnique({ where: { id: userId } });
  }

  getUserFromToken(token: string): Promise<User> {
    const decoded = this.jwtService.decode(token) as { userId?: string } | null;
    const id = decoded?.userId ?? '';
    return this.prisma.user.findUnique({ where: { id } });
  }

  generateTokens(payload: { userId: string }): Token {
    return {
      accessToken: this.generateAccessToken(payload),
      refreshToken: this.generateRefreshToken(payload),
    };
  }

  private generateAccessToken(payload: { userId: string }): string {
    // JwtModule.registerAsync에서 signOptions.expiresIn(초)이 이미 설정되어 있으면 옵션 생략 가능
    return this.jwtService.sign(payload);
  }

  private generateRefreshToken(payload: { userId: string }): string {
    const securityConfig = this.configService.get<SecurityConfig>('security');
    return this.jwtService.sign(payload, {
      secret: this.configService.get<string>('JWT_REFRESH_SECRET'),
      expiresIn: toSeconds(securityConfig?.refreshIn, 60 * 60 * 24 * 30), // 기본 30일
    });
  }

  refreshToken(token: string) {
    try {
      const { userId } = this.jwtService.verify<{ userId: string }>(token, {
        secret: this.configService.get<string>('JWT_REFRESH_SECRET'),
      });
      return this.generateTokens({ userId }); // Access, Refresh 둘 다 새로 발급
    } catch {
      throw new UnauthorizedException();
    }
  }

  async checkEmail(email: string): Promise<{ exists: boolean }> {
    const user = await this.prisma.user.findUnique({
      where: { email: email.toLowerCase() },
      select: { id: true },
    });
    return { exists: !!user };
  }

  /**
   * Magic Link 발송
   * - 토큰 생성 (랜덤 + 해싱)
   * - DB에 저장 (15분 만료)
   * - 이메일 발송
   */
  async sendMagicLink(email: string): Promise<{ success: boolean }> {
    const normalizedEmail = email.toLowerCase().trim();

    // 1) 토큰 생성 (URL-safe 랜덤 문자열)
    const rawToken = crypto.randomBytes(32).toString('base64url');
    const hashedToken = crypto
      .createHash('sha256')
      .update(rawToken)
      .digest('hex');

    // 2) 만료 시간 설정 (15분)
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000);

    // 3) 기존 미사용 토큰 삭제 (같은 이메일)
    await this.prisma.magicLinkToken.deleteMany({
      where: {
        email: normalizedEmail,
        usedAt: null,
      },
    });

    // 4) 새 토큰 저장
    await this.prisma.magicLinkToken.create({
      data: {
        email: normalizedEmail,
        token: hashedToken,
        expiresAt,
      },
    });

    // 5) Magic Link URL 생성
    const baseUrl =
      this.configService.get<string>('FRONTEND_URL') || 'http://localhost:3001';
    const magicLinkUrl = `${baseUrl}/api/bff/auth/magic/verify?token=${rawToken}`;

    // 6) 이메일 발송
    const fromEmail =
      this.configService.get<string>('RESEND_FROM_EMAIL') ||
      'BuryIt <noreply@buryit.com>';

    try {
      await this.resend.emails.send({
        from: fromEmail,
        to: normalizedEmail,
        subject: 'Enter the Graveyard 🪦',
        html: `
          <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 480px; margin: 0 auto; padding: 40px 20px; background: #0a0a0a; color: #fff;">
            <div style="text-align: center; margin-bottom: 32px;">
              <img src="${baseUrl}/assets/logos/logo.png" alt="BuryIt" style="height: 48px; margin-bottom: 8px;" />
              <h1 style="font-size: 24px; margin: 0; color: #fff; font-weight: 600;">BuryIt</h1>
            </div>
            <p style="font-size: 14px; color: #71717a; text-align: center; margin-bottom: 32px;">
              Click below to enter the graveyard.<br/>This link expires in 15 minutes.
            </p>

            <div style="text-align: center; margin: 32px 0;">
              <a href="${magicLinkUrl}"
                 style="display: inline-block; background: linear-gradient(to right, #7c3aed, #c026d3); color: white; padding: 14px 32px; border-radius: 8px; text-decoration: none; font-weight: 600; font-size: 16px;">
                Enter the Graveyard
              </a>
            </div>

            <p style="font-size: 12px; color: #52525b; text-align: center; margin-top: 32px;">
              Didn't request this? No worries, just ignore it. R.I.P.
            </p>

            <hr style="border: none; border-top: 1px solid #27272a; margin: 32px 0;" />

            <p style="font-size: 11px; color: #52525b; text-align: center;">
              Everyone has something to bury.
            </p>
          </div>
        `,
      });

      this.logger.log(`Magic link sent to ${normalizedEmail}`);
      return { success: true };
    } catch (error) {
      this.logger.error(
        `Failed to send magic link to ${normalizedEmail}`,
        error,
      );
      throw new BadRequestException('Failed to send email. Please try again.');
    }
  }

  /**
   * Magic Link 검증
   * - 토큰 유효성 확인
   * - 사용자 생성 또는 로그인
   * - JWT 토큰 발급
   */
  async verifyMagicLink(rawToken: string): Promise<Token & { user: User }> {
    // 1) 토큰 해싱
    const hashedToken = crypto
      .createHash('sha256')
      .update(rawToken)
      .digest('hex');

    // 2) DB에서 토큰 조회
    const magicLinkToken = await this.prisma.magicLinkToken.findUnique({
      where: { token: hashedToken },
    });

    if (!magicLinkToken) {
      throw new BadRequestException('Invalid or expired link');
    }

    // 3) 만료 확인
    if (magicLinkToken.expiresAt < new Date()) {
      throw new BadRequestException(
        'This link has expired. Please request a new one.',
      );
    }

    // 4) 이미 사용됨 확인
    if (magicLinkToken.usedAt) {
      throw new BadRequestException('This link has already been used.');
    }

    // 5) 토큰 사용 처리
    await this.prisma.magicLinkToken.update({
      where: { id: magicLinkToken.id },
      data: { usedAt: new Date() },
    });

    const email = magicLinkToken.email;

    // 6) 사용자 조회 또는 생성
    let user = await this.prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      // 신규 사용자 생성
      user = await this.prisma.user.create({
        data: {
          email,
          nickname: generateAnonymousName(),
          avatarUrl: generateRandomAvatarUrl(),
          role: 'USER',
        },
      });
      this.logger.log(`New user created via magic link: ${user.id}`);
    } else {
      this.logger.log(`Existing user logged in via magic link: ${user.id}`);
    }

    // 7) JWT 토큰 발급
    const tokens = this.generateTokens({ userId: user.id });
    return { ...tokens, user };
  }
}
