export interface ProblemDetails {
  type?: string;
  title?: string;
  status?: number;
  detail?: string;
  instance?: string;
  errors?: Record<string, string[]>;
}

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
    public readonly problem?: ProblemDetails
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export async function parseApiError(response: Response): Promise<ApiError> {
  const contentType = response.headers.get('content-type') ?? '';
  if (contentType.includes('application/json') || contentType.includes('application/problem+json')) {
    try {
      const problem = (await response.json()) as ProblemDetails;
      const message = problem.detail ?? problem.title ?? `HTTP ${response.status}`;
      return new ApiError(response.status, message, problem);
    } catch {
      // fall through
    }
  }
  return new ApiError(response.status, `HTTP ${response.status} ${response.statusText}`);
}
