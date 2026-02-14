// S3操作サービス

import {
  DeleteObjectCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';

// S3クライアントの初期化（LocalStack用）
const s3Client = new S3Client({
  endpoint: process.env.S3_ENDPOINT || 'http://localstack:4566',
  region: 'us-east-1',
  credentials: {
    accessKeyId: 'test',
    secretAccessKey: 'test',
  },
  forcePathStyle: true,
});

const bucketName = process.env.S3_BUCKET_NAME;

// S3に画像をアップロードする
export const uploadToS3 = async (
  filename: string,
  fileBuffer: Buffer,
  contentType: string = 'image/jpeg',
): Promise<string> => {
  const command = new PutObjectCommand({
    Bucket: bucketName,
    Key: filename,
    Body: fileBuffer,
    ContentType: contentType,
  });

  await s3Client.send(command);

  // S3上のURLを返す
  const s3Endpoint = process.env.S3_ENDPOINT || 'http://localstack:4566';
  const s3Url = s3Endpoint.includes('localstack')
    ? s3Endpoint.replace('localstack', 'localhost')
    : s3Endpoint;
  return `${s3Url}/${bucketName}/${filename}`;
};

// S3から画像を削除する
export const deleteFromS3 = async (filename: string): Promise<void> => {
  const command = new DeleteObjectCommand({
    Bucket: bucketName,
    Key: filename,
  });

  await s3Client.send(command);
};
