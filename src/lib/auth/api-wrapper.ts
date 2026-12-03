import { NextResponse } from 'next/server';
import {
  AuthError,
  requireAdmin,
  requireSuperAdmin,
  requireMaster,
  requireAgent,
  requireUser,
  type AuthenticatedContext,
  type UserRole,
} from './rbac';

type HandlerCtx<P> = {
  req: Request;
  ctx: AuthenticatedContext;
  params: P;
};

type Handler<P> = (ctx: HandlerCtx<P>) => Promise<Response>;

interface WithAuthOptions {
  role?: UserRole;
}

export function withAuth<P = Record<string, string>>(
  handler: Handler<P>,
  options: WithAuthOptions = {}
) {
  return async (req: Request, routeCtx?: { params: P }): Promise<Response> => {
    try {
      const auth =
        options.role === 'super_admin'
          ? await requireSuperAdmin(req)
          : options.role === 'admin'
          ? await requireAdmin(req)
          : options.role === 'master'
          ? await requireMaster(req)
          : options.role === 'agent'
          ? await requireAgent(req)
          : await requireUser(req);

      return await handler({
        req,
        ctx: auth,
        params: (routeCtx?.params || ({} as P)) as P,
      });
    } catch (err) {
      if (err instanceof AuthError) {
        return NextResponse.json(
          { success: false, code: err.code, message: err.message },
          { status: err.statusCode }
        );
      }
      const message = err instanceof Error ? err.message : 'Internal server error';
      return NextResponse.json(
        { success: false, code: 'INTERNAL_ERROR', message },
        { status: 500 }
      );
    }
  };
}
