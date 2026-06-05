import {
  Args,
  Mutation,
  Parent,
  Query,
  ResolveField,
  Resolver,
} from '@nestjs/graphql';
import { User } from '../users/models/user.model';
import { AuthService } from './auth.service';
import { LoginInput } from './dto/login.input';
import { RefreshTokenInput } from './dto/refresh-token.input';
import { SignupInput } from './dto/signup.input';
import { SocialLoginInput, SocialProvider } from './dto/social-login.input';
import { Auth } from './models/auth.model';
import { CheckEmailResult } from './models/check-email-result.model';
import { SendMagicLinkResult } from './models/magic-link-result.model';
import { Token } from './models/token.model';

@Resolver(() => Auth)
export class AuthResolver {
  constructor(private readonly auth: AuthService) {}

  @Query(() => CheckEmailResult, { description: 'Check if email exists' })
  async checkEmail(
    @Args('email', { description: 'Email to check' }) email: string,
  ): Promise<CheckEmailResult> {
    return this.auth.checkEmail(email);
  }

  @Mutation(() => Auth)
  async signup(@Args('data') data: SignupInput) {
    data.email = data.email.toLowerCase();
    const { accessToken, refreshToken } = await this.auth.createUser(data);
    return {
      accessToken,
      refreshToken,
    };
  }

  @Mutation(() => Auth)
  async login(@Args('data') { email, password }: LoginInput) {
    const { accessToken, refreshToken } = await this.auth.login(
      email.toLowerCase(),
      password,
    );
    return {
      accessToken,
      refreshToken,
    };
  }

  @Mutation(() => Auth)
  async socialLogin(@Args('input') input: SocialLoginInput) {
    let result: { accessToken: string; refreshToken: string };

    switch (input.provider) {
      case SocialProvider.GITHUB:
        result = await this.auth.socialLoginWithGitHub(input.accessToken);
        break;
      case SocialProvider.GOOGLE:
        result = await this.auth.socialLoginWithGoogle(input.accessToken);
        break;
      case SocialProvider.APPLE:
        result = await this.auth.socialLoginWithApple(input.accessToken);
        break;
      default:
        throw new Error('Unsupported provider');
    }

    return {
      accessToken: result.accessToken,
      refreshToken: result.refreshToken,
    };
  }

  @Mutation(() => Token)
  async refreshToken(@Args() { token }: RefreshTokenInput) {
    return this.auth.refreshToken(token);
  }

  @ResolveField('user', () => User)
  async user(@Parent() auth: Auth) {
    return await this.auth.getUserFromToken(auth.accessToken);
  }

  @Mutation(() => SendMagicLinkResult, {
    description: 'Send a magic link to the email address',
  })
  async sendMagicLink(
    @Args('email', { description: 'Email to send magic link to' })
    email: string,
  ): Promise<SendMagicLinkResult> {
    return this.auth.sendMagicLink(email);
  }

  @Mutation(() => Auth, {
    description: 'Verify magic link token and login/signup user',
  })
  async verifyMagicLink(
    @Args('token', { description: 'Magic link token from email' })
    token: string,
  ) {
    const result = await this.auth.verifyMagicLink(token);
    return {
      accessToken: result.accessToken,
      refreshToken: result.refreshToken,
    };
  }
}
