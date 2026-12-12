const DEFAULT_API_BASE_URL = '/api';

export class ApiRequestError extends Error {
  public readonly statusCode: number;

  constructor(message: string, statusCode: number) {
    super(message);
    this.name = 'ApiRequestError';
    this.statusCode = statusCode;
  }
}

function resolveApiBaseUrl(): string {
  const configuredBaseUrl = import.meta.env.VITE_API_BASE_URL;
  if (typeof configuredBaseUrl === 'string' && configuredBaseUrl.trim().length > 0) {
    return configuredBaseUrl.replace(/\/+$/, '');
  }
  return DEFAULT_API_BASE_URL;
}

function buildRequestUrl(endpointPath: string): string {
  const baseUrl = resolveApiBaseUrl();
  const normalizedPath = endpointPath.startsWith('/') ? endpointPath : `/${endpointPath}`;
  return `${baseUrl}${normalizedPath}`;
}

async function extractErrorMessage(response: Response): Promise<string> {
  try {
    const errorBody: unknown = await response.json();
    if (typeof errorBody === 'object' && errorBody !== null && 'message' in errorBody) {
      const candidateMessage = (errorBody as { message: unknown }).message;
      if (typeof candidateMessage === 'string' && candidateMessage.trim().length > 0) {
        return candidateMessage;
      }
      if (Array.isArray(candidateMessage) && candidateMessage.length > 0) {
        return candidateMessage.map(String).join(', ');
      }
    }
  } catch {
    // Fallback to HTTP status text when response body is not valid JSON.
  }
  return `Request failed with status ${response.status} (${response.statusText || 'Unknown error'})`;
}

export interface ApiRequestOptions {
  method?: 'GET' | 'POST' | 'PATCH';
  body?: unknown;
  signal?: AbortSignal;
}

export interface ApiJsonResponse<ResponseData> {
  statusCode: number;
  data: ResponseData;
}

export async function requestJsonWithStatus<ResponseData>(
  endpointPath: string,
  options: ApiRequestOptions = {},
): Promise<ApiJsonResponse<ResponseData>> {
  const { method = 'GET', body, signal } = options;
  const headers: Record<string, string> = {
    Accept: 'application/json',
  };

  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  const response = await fetch(buildRequestUrl(endpointPath), {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
    signal,
  });

  if (!response.ok) {
    const errorMessage = await extractErrorMessage(response);
    throw new ApiRequestError(errorMessage, response.status);
  }

  const responseData = (await response.json()) as ResponseData;
  return {
    statusCode: response.status,
    data: responseData,
  };
}

export async function requestJson<ResponseData>(
  endpointPath: string,
  options: ApiRequestOptions = {},
): Promise<ResponseData> {
  const responseResult = await requestJsonWithStatus<ResponseData>(
    endpointPath,
    options,
  );
  return responseResult.data;
}
