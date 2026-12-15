import { Injectable, Logger, NotFoundException, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  DeleteObjectCommand,
  GetObjectCommand,
  NoSuchKey,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import type { Readable } from 'node:stream';

export interface StoredObject {
  body: Readable;
  contentType?: string;
  contentLength?: number;
  etag?: string;
}

/**
 * Talks to the image bucket: Amazon S3 (with the server's IAM role) when S3_BUCKET is set, otherwise
 * Backblaze B2 through its S3-compatible API. Knows nothing about images: it puts, gets and deletes
 * objects by key. Keys are stored in the DB, never full URLs, so the bucket can change freely.
 */
@Injectable()
export class StorageService implements OnModuleInit {
  private readonly logger = new Logger(StorageService.name);
  private s3!: S3Client;
  private bucket!: string;

  constructor(private readonly config: ConfigService) {}

  onModuleInit() {
    const c = this.config.getOrThrow<Record<string, string | undefined>>('storage');
    if (c.s3Bucket) {
      this.bucket = c.s3Bucket;
      // No credentials here: the SDK finds the EC2 instance role (or AWS_* variables locally).
      this.s3 = new S3Client({ region: c.s3Region });
      this.logger.log(`Images: Amazon S3 bucket ${this.bucket} (${c.s3Region})`);
      return;
    }
    const missing = ['keyId', 'applicationKey', 'bucket', 'endpoint', 'region'].filter((k) => !c[k]);
    if (missing.length) {
      throw new Error(`Storage is not configured: set S3_BUCKET, or ${missing.join(', ')} (B2_* in apps/backend/.env)`);
    }
    this.bucket = c.bucket!;
    this.s3 = new S3Client({
      endpoint: c.endpoint,
      region: c.region,
      credentials: { accessKeyId: c.keyId!, secretAccessKey: c.applicationKey! },
      // B2 doesn't support the newer default checksums on every call.
      requestChecksumCalculation: 'WHEN_REQUIRED',
      responseChecksumValidation: 'WHEN_REQUIRED',
    });
    this.logger.log(`Images: Backblaze B2 bucket ${this.bucket}`);
  }

  /** Public address of a key, as browsers should request it. */
  publicUrl(key: string): string {
    return `${this.config.get<string>('storage.publicBaseUrl')}/${key}`;
  }

  async put(key: string, body: Buffer, contentType: string): Promise<void> {
    await this.s3.send(
      new PutObjectCommand({
        Bucket: this.bucket,
        Key: key,
        Body: body,
        ContentType: contentType,
        // Keys carry a content hash, so an object never changes: cache it for a year.
        CacheControl: 'public, max-age=31536000, immutable',
      }),
    );
  }

  async get(key: string): Promise<StoredObject> {
    try {
      const res = await this.s3.send(new GetObjectCommand({ Bucket: this.bucket, Key: key }));
      return {
        body: res.Body as Readable,
        contentType: res.ContentType,
        contentLength: res.ContentLength,
        etag: res.ETag,
      };
    } catch (err) {
      if (err instanceof NoSuchKey || (err as { name?: string }).name === 'NoSuchKey') {
        throw new NotFoundException('Image not found');
      }
      throw err;
    }
  }

  /** Best effort: a failed delete only leaves an unused file behind, so it is logged, not thrown. */
  async remove(keys: string[]): Promise<void> {
    const results = await Promise.allSettled(
      keys.map((Key) => this.s3.send(new DeleteObjectCommand({ Bucket: this.bucket, Key }))),
    );
    const failed = results.filter((r) => r.status === 'rejected') as PromiseRejectedResult[];
    if (failed.length) {
      this.logger.warn(`Couldn't delete ${failed.length} file(s) from ${this.bucket}: ${(failed[0].reason as Error).message}`);
    }
  }
}
