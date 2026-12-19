// src/lib/__tests__/error-reporting.test.ts v5.3.8
import { afterEach, describe, expect, it, vi } from 'vitest';

const { captureException } = vi.hoisted(() => ({ captureException: vi.fn() }));
vi.mock('@sentry/nextjs', () => ({ captureException }));

import { reportServerError } from '../error-reporting';

afterEach(() => {
  vi.unstubAllEnvs();
  captureException.mockReset();
});

describe('reportServerError', () => {
  it('未配置 SENTRY_DSN 时静默跳过上报', () => {
    vi.stubEnv('SENTRY_DSN', '');
    reportServerError(new Error('ignored'), { path: '/api/progress' });
    expect(captureException).not.toHaveBeenCalled();
  });

  it('配置 SENTRY_DSN 时上报错误并附带上下文', () => {
    vi.stubEnv('SENTRY_DSN', 'https://example.invalid/1');
    const error = new Error('boom');
    reportServerError(error, { path: '/api/progress', method: 'POST', route: '/api/progress' });
    expect(captureException).toHaveBeenCalledTimes(1);
    expect(captureException).toHaveBeenCalledWith(error, {
      extra: { path: '/api/progress', method: 'POST', route: '/api/progress' },
    });
  });

  it('缺少上下文时仍以 undefined 字段上报', () => {
    vi.stubEnv('SENTRY_DSN', 'https://example.invalid/1');
    reportServerError('raw-error');
    expect(captureException).toHaveBeenCalledWith('raw-error', {
      extra: { path: undefined, method: undefined, route: undefined },
    });
  });
});
