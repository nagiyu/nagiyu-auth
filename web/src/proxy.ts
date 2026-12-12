import { createAuthMiddleware } from '@nagiyu/nextjs/middleware';
import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';

// テスト環境で認証をスキップする場合は、auth を読み込まない
// (読み込むと、モジュールの初期化で Google OAuth の環境変数の検証などが走るため)
const skipAuthCheck = process.env.SKIP_AUTH_CHECK === 'true';
const authMiddlewareHandler = createAuthMiddleware({
  isPublicPath: (pathname) =>
    pathname.startsWith('/signin') ||
    pathname.startsWith('/plans') ||
    pathname.startsWith('/legal'),
  getCallbackUrl: (request) => request.nextUrl.pathname + request.nextUrl.search,
});

export default async function proxy(req: NextRequest) {
  // テスト環境で認証をスキップ
  if (skipAuthCheck) {
    return NextResponse.next();
  }

  // 本番環境では NextAuth の middleware を使用
  const { auth } = await import('@/lib/auth/auth');

  // auth() でラップされた middleware を作成
  const authMiddleware = auth(authMiddlewareHandler);

  // NextAuth middleware を実行
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return (authMiddleware as any)(req);
}

// proxy は Node.js runtime で動き、runtime の指定はできない
export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico|auth).*)'],
};
