/**
 * Error handling utilities for consistent error management.
 * Provides safe error message extraction and error creation.
 */

import { ERROR_MESSAGES } from './constants.js';

/**
 * Creates an Error with a base message and details from another error.
 * Safely handles both Error instances and unknown error types.
 *
 * @param baseMessage - The base error message
 * @param error - The original error to extract details from
 * @returns A new Error with combined message
 * @example
 * ```typescript
 * try {
 *   await riskyOperation();
 * } catch (error) {
 *   throw createError('Operation failed', error);
 * }
 * ```
 */
export function createError(baseMessage: string, error: unknown): Error {
  if (error instanceof Error) {
    return new Error(`${baseMessage}: ${error.message}`);
  }
  return new Error(`${baseMessage}: ${ERROR_MESSAGES.UNKNOWN_ERROR}`);
}

/**
 * Safely extracts an error message from an unknown error value.
 * Returns a generic message if the error is not an Error instance.
 *
 * @param error - The error to extract message from
 * @returns The error message string
 * @example
 * ```typescript
 * catch (error) {
 *   console.error(getErrorMessage(error));
 * }
 * ```
 */
export function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }
  return ERROR_MESSAGES.UNKNOWN_ERROR;
}
