import { act, renderHook } from '@testing-library/react-native';

import { useDebouncedValue } from './useDebouncedValue';

async function advanceTimers(ms: number) {
  await act(async () => {
    jest.advanceTimersByTime(ms);
  });
}

describe('useDebouncedValue', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it('returns the initial value immediately', async () => {
    const { result } = await renderHook(() => useDebouncedValue('a', 300));
    expect(result.current).toBe('a');
  });

  it('does not update before the delay has elapsed', async () => {
    const { result, rerender } = await renderHook<string, { value: string }>(({ value }) => useDebouncedValue(value, 300), {
      initialProps: { value: 'a' },
    });

    await rerender({ value: 'b' });
    await advanceTimers(200);

    expect(result.current).toBe('a');
  });

  it('updates to the latest value after the delay elapses', async () => {
    const { result, rerender } = await renderHook<string, { value: string }>(({ value }) => useDebouncedValue(value, 300), {
      initialProps: { value: 'a' },
    });

    await rerender({ value: 'b' });
    await advanceTimers(300);

    expect(result.current).toBe('b');
  });

  it('resets the timer on rapid successive changes', async () => {
    const { result, rerender } = await renderHook<string, { value: string }>(({ value }) => useDebouncedValue(value, 300), {
      initialProps: { value: 'a' },
    });

    await rerender({ value: 'b' });
    await advanceTimers(200);
    await rerender({ value: 'c' });
    await advanceTimers(200);

    expect(result.current).toBe('a');

    await advanceTimers(100);
    expect(result.current).toBe('c');
  });
});
