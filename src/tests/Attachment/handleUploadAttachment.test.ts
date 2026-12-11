import { describe, it, expect } from 'vitest';
import type { Request, Response } from 'express';
import { createUploadController } from '@/domains/Attachment/Controller/handleUploadAttachment.js';
import type { Container } from '@/domains/Attachment/Services/composition-root.js';
import { ThreatDetectedError } from '@/shared/types/error.js';

function createFakeRequest(overrides: Partial<Request> = {}): Request {
  return {
    file: { path: '/tmp/does-not-exist-test-file', mimetype: 'text/plain' },
    body: { user_id: '1' },
    ...overrides,
  } as unknown as Request;
}

function createFakeResponse() {
  const res = {
    statusCode: 0,
    body: undefined as unknown,
    status(code: number) {
      res.statusCode = code;
      return res;
    },
    json(payload: unknown) {
      res.body = payload;
      return res;
    },
  };
  return res as unknown as Response & { statusCode: number; body: unknown };
}

function createContainerWithUpload(upload: Container['request']['upload']): Container {
  return { request: { upload } } as unknown as Container;
}

describe('createUploadController', () => {
  it('responds 422 with ThreatDetected when the scanner flags the file', async () => {
    const controller = createUploadController(
      createContainerWithUpload(async () => {
        throw new ThreatDetectedError();
      }),
    );
    const res = createFakeResponse();

    await controller(createFakeRequest(), res);

    expect(res.statusCode).toBe(422);
    expect(res.body).toMatchObject({ error: 'ThreatDetected' });
  });

  it('responds 500 when an unexpected error occurs', async () => {
    const controller = createUploadController(
      createContainerWithUpload(async () => {
        throw new Error('storage exploded');
      }),
    );
    const res = createFakeResponse();

    await controller(createFakeRequest(), res);

    expect(res.statusCode).toBe(500);
    expect(res.body).toMatchObject({ error: 'Upload failed' });
  });

  it('responds 200 with the attachment id on success', async () => {
    const controller = createUploadController(
      createContainerWithUpload(async () => 'attachment-123'),
    );
    const res = createFakeResponse();

    await controller(createFakeRequest(), res);

    expect(res.statusCode).toBe(200);
    expect(res.body).toMatchObject({ data: { attachmentId: 'attachment-123' } });
  });
});