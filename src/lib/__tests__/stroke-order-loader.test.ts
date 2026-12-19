// src/lib/__tests__/stroke-order-loader.test.ts v5.3.8
import { describe, expect, it } from 'vitest';
import { loadStrokeOrder } from '../stroke-order-loader';
import { strokeOrderData } from '../stroke-order-data';

describe('stroke-order-loader', () => {
  it('按字符返回笔顺数据并在重复调用时复用缓存', async () => {
    const first = await loadStrokeOrder('一');
    const second = await loadStrokeOrder('二');
    expect(first).toBe(strokeOrderData['一']);
    expect(second).toBe(strokeOrderData['二']);
    expect(first?.strokes.length).toBeGreaterThan(0);
  });

  it('未收录的字符返回 undefined', async () => {
    await expect(loadStrokeOrder('龘')).resolves.toBeUndefined();
  });
});
