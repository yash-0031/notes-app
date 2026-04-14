import axios from 'axios';

export function extractApiErrorMessage(
  error: unknown,
  fallback = 'Something went wrong'
): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as
      | {
          message?: string | Record<string, string[]>;
          error?: string;
        }
      | undefined;

    if (typeof data?.message === 'string') {
      return data.message;
    }

    if (data?.message && typeof data.message === 'object') {
      const firstField = Object.values(data.message)[0];
      if (Array.isArray(firstField) && firstField.length > 0) {
        return firstField[0];
      }
    }

    return data?.error || error.message || fallback;
  }

  if (error instanceof Error) {
    return error.message;
  }

  return fallback;
}
