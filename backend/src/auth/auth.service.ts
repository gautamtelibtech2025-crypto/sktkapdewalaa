import {
  Injectable, UnauthorizedException, BadRequestException,
  ConflictException, NotFoundException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service';
import { FirebaseService } from './firebase.service';
import { FirebaseLoginDto } from './dto/firebase-login.dto';
import { EmailLoginDto } from './dto/email-login.dto';
import { RegisterDto } from './dto/register.dto';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
    private config: ConfigService,
    private firebase: FirebaseService,
  ) {}

  // ─── Firebase OTP / Phone Login ─────────────────────────
  async firebaseLogin(dto: FirebaseLoginDto) {
    // Verify Firebase token
    const decoded = await this.firebase.verifyIdToken(dto.idToken);

    let user = await this.prisma.user.findFirst({
      where: {
        OR: [
          { firebaseUid: decoded.uid },
          { phone: decoded.phone_number },
          { email: decoded.email },
        ],
      },
    });

    if (!user) {
      // Auto-register
      user = await this.prisma.user.create({
        data: {
          firebaseUid: decoded.uid,
          name: decoded.name || decoded.phone_number || decoded.email || 'SKT User',
          email: decoded.email || null,
          phone: decoded.phone_number || null,
          provider: decoded.phone_number ? 'phone' : 'email',
          emailVerified: !!decoded.email_verified,
          phoneVerified: !!decoded.phone_number,
        },
      });
    } else {
      // Update firebase uid if missing
      if (!user.firebaseUid) {
        user = await this.prisma.user.update({
          where: { id: user.id },
          data: { firebaseUid: decoded.uid, lastLoginAt: new Date() },
        });
      }
    }

    if (!user.isActive) {
      throw new UnauthorizedException('Account is suspended. Contact support.');
    }

    return this.generateTokens(user);
  }

  // ─── Email Login ────────────────────────────────────────
  async emailLogin(dto: EmailLoginDto) {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });

    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    // If user has no password hash (firebase-only), reject
    throw new BadRequestException('Please use OTP or Firebase login for this account');
  }

  // ─── Register ───────────────────────────────────────────
  async register(dto: RegisterDto) {
    const existing = await this.prisma.user.findFirst({
      where: {
        OR: [
          dto.email ? { email: dto.email } : {},
          dto.phone ? { phone: dto.phone } : {},
        ],
      },
    });

    if (existing) {
      throw new ConflictException('User already exists with this email or phone');
    }

    const user = await this.prisma.user.create({
      data: {
        name: dto.name,
        email: dto.email || null,
        phone: dto.phone || null,
        provider: dto.phone ? 'phone' : 'email',
      },
    });

    return this.generateTokens(user);
  }

  // ─── Refresh Token ──────────────────────────────────────
  async refreshTokens(userId: string, refreshToken: string) {
    const session = await this.prisma.userSession.findFirst({
      where: {
        userId,
        refreshToken,
        expiresAt: { gt: new Date() },
      },
      include: { user: true },
    });

    if (!session) {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }

    return this.generateTokens(session.user);
  }

  // ─── Logout ─────────────────────────────────────────────
  async logout(userId: string, refreshToken: string) {
    await this.prisma.userSession.deleteMany({
      where: { userId, refreshToken },
    });
    return { success: true };
  }

  // ─── Generate Tokens ────────────────────────────────────
  private async generateTokens(user: any) {
    const payload = { sub: user.id, role: user.role, email: user.email };

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(payload, {
        secret: this.config.get('jwt.secret'),
        expiresIn: this.config.get('jwt.expiresIn'),
      }),
      this.jwtService.signAsync(payload, {
        secret: this.config.get('jwt.refreshSecret'),
        expiresIn: this.config.get('jwt.refreshExpiresIn'),
      }),
    ]);

    // Store session
    await this.prisma.userSession.create({
      data: {
        userId: user.id,
        refreshToken,
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
      },
    });

    // Update last login
    await this.prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        avatarUrl: user.avatarUrl,
      },
    };
  }
}
