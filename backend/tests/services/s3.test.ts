import { S3Client } from '@aws-sdk/client-s3';
import { beforeEach, describe, it, vi } from 'vitest';

// 1. まずモックを定義
vi.mock('@aws-sdk/client-s3');

// 2. その後にサービスをインポート

describe('S3 Service', () => {
  const mockSend = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    // S3Clientのインスタンスが持つsendメソッドをモック化
    vi.mocked(S3Client).mockImplementation(
      () =>
        ({
          send: mockSend,
        }) as any,
    );
  });

  it('uploadToS3 > S3にファイルをアップロードできる', async () => {
    mockSend.mockResolvedValue({}); // 成功をシミュレート
  });
});
