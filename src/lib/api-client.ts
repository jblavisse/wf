/**
 * API client for validating Workflowy API keys.
 * Provides validation through test API requests with proper error handling.
 */

import type { ValidationResult } from '../types/index.js';
import { API_NODES_ENDPOINT, API_TIMEOUT_MS, ERROR_MESSAGES } from './constants.js';

/**
 * Checks if an error is a timeout or abort error.
 *
 * @param error - The error to check
 * @returns `true` if the error is a timeout/abort error
 */
function isTimeoutError(error: Error): boolean {
  return error.name === 'TimeoutError' || error.name === 'AbortError';
}

/**
 * Converts HTTP status code to validation result.
 *
 * @param status - HTTP status code from the API response
 * @returns Validation result indicating success or failure with error message
 */
function handleHttpStatus(status: number): ValidationResult {
  if (status === 200) {
    return { success: true };
  }

  if (status === 401 || status === 403) {
    return {
      success: false,
      error: ERROR_MESSAGES.API_KEY_INVALID
    };
  }

  return {
    success: false,
    error: ERROR_MESSAGES.API_KEY_VALIDATION_FAILED
  };
}

/**
 * Converts fetch errors to validation results.
 *
 * @param error - The error caught during fetch operation
 * @returns Validation result with appropriate error message
 */
function handleFetchError(error: unknown): ValidationResult {
  if (!(error instanceof Error)) {
    return {
      success: false,
      error: ERROR_MESSAGES.NETWORK_ERROR
    };
  }

  if (isTimeoutError(error)) {
    return {
      success: false,
      error: ERROR_MESSAGES.CONNECTION_TIMEOUT
    };
  }

  return {
    success: false,
    error: ERROR_MESSAGES.CONNECTION_FAILED
  };
}

/**
 * Validates a Workflowy API key by making a test request to the API.
 * Makes a GET request to the /nodes endpoint to verify authentication.
 *
 * @param apiKey - The Workflowy API key to validate
 * @returns A promise resolving to a validation result indicating success or failure
 * @throws Never throws - all errors are caught and returned in the result
 * @example
 * ```typescript
 * const result = await validateApiKey('my-api-key-123');
 * if (result.success) {
 *   console.log('API key is valid');
 * } else {
 *   console.error('Validation failed:', result.error);
 * }
 * ```
 */
export async function validateApiKey(apiKey: string): Promise<ValidationResult> {
  try {
    const response = await fetch(API_NODES_ENDPOINT, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      signal: AbortSignal.timeout(API_TIMEOUT_MS),
    });

    return handleHttpStatus(response.status);
  } catch (error) {
    return handleFetchError(error);
  }
}
