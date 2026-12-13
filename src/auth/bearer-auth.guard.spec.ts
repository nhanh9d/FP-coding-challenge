import { ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { AuthService } from './auth.service';
import { BearerAuthGuard } from './bearer-auth.guard';

const contextFor = (
  headers: Record<string, string>,
): { context: ExecutionContext; request: Record<string, unknown> } => {
  const request: Record<string, unknown> = { headers };
  const context = {
    switchToHttp: () => ({ getRequest: () => request }),
  } as unknown as ExecutionContext;
  return { context, request };
};

describe('BearerAuthGuard', () => {
  const authService = new AuthService();
  const guard = new BearerAuthGuard(authService);

  it('accepts a valid token and attaches the user to the request', async () => {
    const { token, user } = await authService.login('awmtrg21@gmail.com', 'pw');
    const { context, request } = contextFor({
      authorization: `Bearer ${token}`,
    });

    await expect(guard.canActivate(context)).resolves.toBe(true);
    expect(request.user).toEqual(user);
  });

  it('rejects a request with no Authorization header', async () => {
    const { context } = contextFor({});
    await expect(guard.canActivate(context)).rejects.toThrow(
      UnauthorizedException,
    );
  });

  it('rejects a non-Bearer scheme', async () => {
    const { token } = await authService.login('awmtrg21@gmail.com', 'pw');
    const { context } = contextFor({ authorization: `Basic ${token}` });
    await expect(guard.canActivate(context)).rejects.toThrow(
      'Missing bearer token',
    );
  });

  it.each(['garbage', 'a.b.c', 'a.e30.c'])(
    'rejects an invalid token (%s)',
    async (token) => {
      const { context, request } = contextFor({
        authorization: `Bearer ${token}`,
      });
      await expect(guard.canActivate(context)).rejects.toThrow(
        'Invalid bearer token',
      );
      expect(request.user).toBeUndefined();
    },
  );
});
