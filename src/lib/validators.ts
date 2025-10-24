/**
 * Validation utilities for API keys and configuration data.
 * Provides format validation, security checks, and type guards.
 */

import {
  API_KEY_MIN_LENGTH,
  API_KEY_MAX_LENGTH,
  API_KEY_REGEX,
  CONTROL_CHAR_REGEX,
  ERROR_MESSAGES,
} from './constants.js';

/**
 * Validates the format of an API key without making network requests.
 * Checks for proper length, allowed character set, and absence of control characters.
 *
 * @param input - The API key string to validate
 * @returns `true` if the format is valid, otherwise an error message string
 * @example
 * ```typescript
 * const result = validateApiKeyFormat(userInput);
 * if (result === true) {
 *   // Format is valid, proceed with API validation
 * } else {
 *   console.error(result); // Display error message to user
 * }
 * ```
 */
export function validateApiKeyFormat(input: string): string | true {
  if (!input || input.trim().length === 0) {
    return ERROR_MESSAGES.API_KEY_EMPTY;
  }

  const trimmed = input.trim();

  if (trimmed.length < API_KEY_MIN_LENGTH || trimmed.length > API_KEY_MAX_LENGTH) {
    return ERROR_MESSAGES.API_KEY_INVALID_LENGTH;
  }

  if (!API_KEY_REGEX.test(trimmed)) {
    return ERROR_MESSAGES.API_KEY_INVALID_CHARS;
  }

  if (CONTROL_CHAR_REGEX.test(trimmed)) {
    return ERROR_MESSAGES.API_KEY_CONTROL_CHARS;
  }

  return true;
}

/**
 * Checks if an object contains properties that could be used for prototype pollution attacks.
 * Detects dangerous properties like __proto__, constructor, and prototype.
 *
 * @param obj - The object to check for dangerous properties
 * @returns `true` if dangerous properties are found, `false` otherwise
 * @example
 * ```typescript
 * const userInput = JSON.parse(untrustedData);
 * if (isPrototypePollution(userInput)) {
 *   throw new Error('Security: Prototype pollution attempt detected');
 * }
 * ```
 */
export function isPrototypePollution(obj: unknown): boolean {
  if (!obj || typeof obj !== 'object') {
    return false;
  }

  return '__proto__' in obj || 'constructor' in obj || 'prototype' in obj;
}

/**
 * Validates the structure of a configuration object loaded from disk.
 * Ensures the object is valid JSON with the correct schema and no security risks.
 *
 * @param parsed - The parsed JSON object to validate
 * @returns `null` if valid, otherwise an error message string
 * @example
 * ```typescript
 * const parsed = JSON.parse(fileContent);
 * const error = validateConfigStructure(parsed);
 * if (error) {
 *   throw new Error(error);
 * }
 * ```
 */
export function validateConfigStructure(parsed: unknown): string | null {
  if (!parsed || typeof parsed !== 'object') {
    return ERROR_MESSAGES.CONFIG_INVALID_FORMAT;
  }

  if (isPrototypePollution(parsed)) {
    return ERROR_MESSAGES.CONFIG_SUSPICIOUS_PROPS;
  }

  if (typeof (parsed as { apiKey?: unknown }).apiKey !== 'string') {
    return ERROR_MESSAGES.CONFIG_INVALID_API_KEY;
  }

  return null;
}
