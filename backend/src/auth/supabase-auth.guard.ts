import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { createRemoteJWKSet, decodeProtectedHeader, jwtVerify } from 'jose';
import { AuthService, type SupabaseJwtClaims } from './auth.service.js';

@Injectable()
export class SupabaseAuthGuard implements CanActivate {
  private jwks: ReturnType<typeof createRemoteJWKSet> | null = null;

  constructor(private readonly authService: AuthService) {}

  private getJwks() {
    if (this.jwks) return this.jwks;
    const supabaseUrl =
      process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
    if (!supabaseUrl) return null;
    this.jwks = createRemoteJWKSet(
      new URL(`${supabaseUrl.replace(/\/$/, '')}/auth/v1/.well-known/jwks.json`),
    );
    return this.jwks;
  }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context
      .switchToHttp()
      .getRequest<{ headers: Record<string, string | undefined>; user?: unknown }>();
    const authHeader = request.headers.authorization;

    // Local Docker development mode (never enabled in cloud production)
    if (
      process.env.LOCAL_AUTH_BYPASS === 'true' &&
      authHeader === 'Bearer invitara-local-docker-session'
    ) {
      request.user = await this.authService.syncUserFromJwt({
        sub: 'local-docker-studio-owner',
        email: 'studio@invitara.local',
        user_metadata: { full_name: 'Invitara Local Studio' },
      });
      return true;
    }

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedException('Missing Bearer authorization token');
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      throw new UnauthorizedException('Empty Bearer authorization token');
    }

    let claims: SupabaseJwtClaims;
    try {
      const header = decodeProtectedHeader(token);
      if (header.alg && header.alg.startsWith('HS')) {
        const jwtSecret = process.env.SUPABASE_JWT_SECRET;
        if (!jwtSecret) {
          throw new UnauthorizedException('JWT verification is not configured');
        }
        const secretKey = new TextEncoder().encode(jwtSecret);
        const verified = await jwtVerify(token, secretKey);
        claims = verified.payload as unknown as SupabaseJwtClaims;
      } else {
        const jwks = this.getJwks();
        if (!jwks) {
          throw new UnauthorizedException('JWKS endpoint is not configured');
        }
        const verified = await jwtVerify(token, jwks);
        claims = verified.payload as unknown as SupabaseJwtClaims;
      }
    } catch (error) {
      if (error instanceof UnauthorizedException) throw error;
      throw new UnauthorizedException('Invalid or expired authentication token');
    }

    if (!claims?.sub) {
      throw new UnauthorizedException('Token missing subject claim');
    }

    request.user = await this.authService.syncUserFromJwt(claims);
    return true;
  }
}
