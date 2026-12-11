import path from 'node:path';
import { pathToFileURL } from 'node:url';
import serverless from 'serverless-http';
import type { NextRequest } from 'next/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

type ServerlessHandler = (
  event: Record<string, unknown>,
  context: Record<string, unknown>,
) => Promise<{
  statusCode?: number;
  headers?: Record<string, string | number | boolean>;
  multiValueHeaders?: Record<string, Array<string | number | boolean>>;
  body?: string;
  isBase64Encoded?: boolean;
}>;

let cachedHandler: ServerlessHandler | null = null;

async function getApiHandler(): Promise<ServerlessHandler> {
  if (cachedHandler) return cachedHandler;
  const serverEntry = path.resolve(process.cwd(), 'server', 'dist', 'app', 'createApp.js');
  const mod = (await import(/* webpackIgnore: true */ pathToFileURL(serverEntry).href)) as {
    createApp?: () => unknown;
    default?: { createApp?: () => unknown };
  };
  const createApp = mod.createApp || mod.default?.createApp;
  if (!createApp) {
    throw new Error('createApp export missing from server/dist/app/createApp.js');
  }
  cachedHandler = serverless(createApp() as Parameters<typeof serverless>[0]) as ServerlessHandler;
  return cachedHandler;
}

async function handleApiRequest(request: NextRequest): Promise<Response> {
  const url = new URL(request.url);
  const headers: Record<string, string> = {};
  request.headers.forEach((value, key) => {
    headers[key] = value;
  });

  const bodyBuf =
    request.method === 'GET' || request.method === 'HEAD'
      ? undefined
      : Buffer.from(await request.arrayBuffer());

  const event = {
    version: '2.0',
    routeKey: '$default',
    rawPath: url.pathname,
    rawQueryString: url.search.replace(/^\?/, ''),
    headers,
    body: bodyBuf ? bodyBuf.toString('base64') : undefined,
    isBase64Encoded: Boolean(bodyBuf),
    requestContext: {
      http: {
        method: request.method,
        path: url.pathname,
        sourceIp:
          headers['x-nf-client-connection-ip']?.trim() ||
          headers['x-forwarded-for']?.split(',').pop()?.trim() ||
          '127.0.0.1',
      },
    },
  };

  const handler = await getApiHandler();
  const result = await handler(event, {});
  const outHeaders = new Headers();

  if (result.headers) {
    for (const [k, v] of Object.entries(result.headers)) {
      if (v !== undefined) outHeaders.set(k, String(v));
    }
  }
  if (result.multiValueHeaders) {
    for (const [k, vals] of Object.entries(result.multiValueHeaders)) {
      for (const v of vals) {
        outHeaders.append(k, String(v));
      }
    }
  }

  const bodyOut = result.body
    ? result.isBase64Encoded
      ? Buffer.from(result.body, 'base64')
      : result.body
    : null;

  return new Response(bodyOut, {
    status: result.statusCode ?? 200,
    headers: outHeaders,
  });
}

export async function GET(request: NextRequest) {
  return handleApiRequest(request);
}

export async function POST(request: NextRequest) {
  return handleApiRequest(request);
}

export async function PUT(request: NextRequest) {
  return handleApiRequest(request);
}

export async function PATCH(request: NextRequest) {
  return handleApiRequest(request);
}

export async function DELETE(request: NextRequest) {
  return handleApiRequest(request);
}

export async function OPTIONS(request: NextRequest) {
  return handleApiRequest(request);
}
