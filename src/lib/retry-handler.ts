/**
 * Retry logic utilities with exponential backoff.
 * Handles retry prompts and delays between attempts.
 */

import { confirm } from '@inquirer/prompts';
import chalk from 'chalk';
import { MAX_RETRY_ATTEMPTS, RETRY_BACKOFF_DELAYS, ERROR_MESSAGES } from './constants.js';

/**
 * Pauses execution with exponential backoff based on attempt number.
 * No delay on first attempt (attemptNumber = 0).
 *
 * @param attemptNumber - The current attempt number (0-indexed)
 * @example
 * ```typescript
 * for (let attempt = 0; attempt < 3; attempt++) {
 *   await sleepWithBackoff(attempt);
 *   // Try operation
 * }
 * ```
 */
export async function sleepWithBackoff(attemptNumber: number): Promise<void> {
  if (attemptNumber === 0) {
    return;
  }

  const delay = RETRY_BACKOFF_DELAYS[attemptNumber];
  console.log(chalk.gray(`Waiting ${delay / 1000}s before retry...`));
  await new Promise(resolve => setTimeout(resolve, delay));
}

/**
 * Prompts user whether to retry after a failed attempt.
 * Exits the process if max attempts reached.
 *
 * @param attemptNumber - The current attempt number (1-indexed after first failure)
 * @param maxAttempts - Maximum number of attempts allowed
 * @returns `true` if user wants to retry, `false` otherwise
 * @example
 * ```typescript
 * if (!isValid) {
 *   const shouldRetry = await promptForRetry(attempts, 3);
 *   if (!shouldRetry) return;
 * }
 * ```
 */
export async function promptForRetry(
  attemptNumber: number,
  maxAttempts: number = MAX_RETRY_ATTEMPTS
): Promise<boolean> {
  if (attemptNumber >= maxAttempts) {
    console.log(chalk.red(ERROR_MESSAGES.MAX_ATTEMPTS_REACHED));
    process.exit(1);
  }

  const shouldRetry = await confirm({
    message: 'Would you like to try again?',
    default: true,
  });

  if (!shouldRetry) {
    console.log(chalk.yellow('Configuration cancelled.'));
  }

  return shouldRetry;
}
