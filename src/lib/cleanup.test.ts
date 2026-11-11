import { describe, expect, it, vi } from 'vitest';
import { stopMediaStream, revokeBlobUrl } from './cleanup';

describe('Resource Cleanup Utilities', () => {
  it('stops all tracks in a MediaStream and does not throw if null', () => {
    const stopMock1 = vi.fn();
    const stopMock2 = vi.fn();
    const fakeStream = {
      getTracks: () => [
        { stop: stopMock1 },
        { stop: stopMock2 },
      ],
    } as unknown as MediaStream;

    stopMediaStream(fakeStream);
    expect(stopMock1).toHaveBeenCalledOnce();
    expect(stopMock2).toHaveBeenCalledOnce();

    expect(() => stopMediaStream(null)).not.toThrow();
  });

  it('revokes blob URLs and ignores non-blob or null URLs', () => {
    const revokeMock = vi.fn();
    globalThis.URL.revokeObjectURL = revokeMock;

    revokeBlobUrl('blob:http://localhost:5173/123-abc');
    expect(revokeMock).toHaveBeenCalledWith('blob:http://localhost:5173/123-abc');

    revokeMock.mockClear();
    revokeBlobUrl('https://example.com/photo.jpg');
    expect(revokeMock).not.toHaveBeenCalled();

    revokeBlobUrl(null);
    expect(revokeMock).not.toHaveBeenCalled();
  });
});
