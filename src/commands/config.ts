/**
 * Configuration command handler for the Workflowy CLI.
 * Provides interactive API key setup with validation and retry logic.
 */

import { password, confirm } from '@inquirer/prompts';
import chalk from 'chalk';
import { loadConfig, saveConfig } from '../lib/config-manager.js';
import { validateApiKey } from '../lib/api-client.js';
import { validateApiKeyFormat } from '../lib/validators.js';
import { sleepWithBackoff, promptForRetry } from '../lib/retry-handler.js';
import { getErrorMessage } from '../lib/error-handler.js';
import { MAX_RETRY_ATTEMPTS } from '../lib/constants.js';

/**
 * Checks if configuration exists and prompts for overwrite confirmation.
 *
 * @returns `true` if should proceed with configuration, `false` if cancelled
 */
async function checkExistingConfig(): Promise<boolean> {
  const existingKey = await loadConfig();

  if (!existingKey) {
    return true;
  }

  const shouldOverwrite = await confirm({
    message: 'Configuration file already exists. Do you want to overwrite it?',
    default: false,
  });

  if (!shouldOverwrite) {
    console.log(chalk.yellow('Configuration cancelled.'));
  }

  return shouldOverwrite;
}

/**
 * Prompts user for API key with masked input and format validation.
 *
 * @returns Trimmed API key string
 */
async function promptForApiKey(): Promise<string> {
  const apiKey = await password({
    message: 'Enter your Workflowy API key:',
    mask: '*',
    validate: validateApiKeyFormat,
  });

  return apiKey.trim();
}

/**
 * Validates API key and saves it to configuration if valid.
 *
 * @param apiKey - The API key to validate and save
 * @returns `true` if validation and save succeeded, `false` otherwise
 */
async function validateAndSaveApiKey(apiKey: string): Promise<boolean> {
  console.log(chalk.gray('Validating API key...'));

  const result = await validateApiKey(apiKey);

  if (result.success) {
    await saveConfig(apiKey);
    console.log(chalk.green('✓ API key configured successfully'));
    return true;
  }

  console.log(chalk.red(`✗ ${result.error}`));
  return false;
}

/**
 * Main retry loop for API key configuration with exponential backoff.
 * Continues prompting until validation succeeds or max attempts reached.
 */
async function retryLoop(): Promise<void> {
  let isValid = false;
  let attempts = 0;

  while (!isValid && attempts < MAX_RETRY_ATTEMPTS) {
    await sleepWithBackoff(attempts);

    const apiKey = await promptForApiKey();
    isValid = await validateAndSaveApiKey(apiKey);

    if (!isValid) {
      attempts++;
      const shouldContinue = await promptForRetry(attempts, MAX_RETRY_ATTEMPTS);
      if (!shouldContinue) {
        return;
      }
    }
  }
}

/**
 * CLI command handler for configuring the Workflowy API key.
 * Prompts user for API key, validates it against the Workflowy API,
 * and saves it to ~/.wfrc with secure permissions (0o600).
 *
 * Includes:
 * - Overwrite confirmation for existing config
 * - Format validation before API call
 * - Retry logic with exponential backoff (max 3 attempts)
 * - User-friendly error messages
 *
 * @throws Never throws - handles all errors internally and exits process on failure
 * @example
 * ```typescript
 * // Called by Commander.js
 * program.command('config').action(configCommand);
 * ```
 */
export async function configCommand(): Promise<void> {
  try {
    const shouldContinue = await checkExistingConfig();
    if (!shouldContinue) {
      return;
    }

    await retryLoop();
  } catch (error) {
    console.error(chalk.red(`Error: ${getErrorMessage(error)}`));
    process.exit(1);
  }
}
