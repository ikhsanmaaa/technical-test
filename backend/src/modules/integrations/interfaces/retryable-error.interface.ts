export interface RetryableError extends Error {
  statusCode?: number;
  isTimeout?: boolean;
}
