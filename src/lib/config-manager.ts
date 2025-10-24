/**
 * Configuration file management for Workflowy CLI.
 * Handles secure reading, writing, and validation of API key configuration.
 */

import { homedir } from 'node:os';
import { join } from 'node:path';
import { readFile, writeFile, rename, unlink } from 'node:fs/promises';
import type { Config } from '../types/index.js';
import { CONFIG_FILE_PERMISSIONS, ERROR_MESSAGES } from './constants.js';
import { validateConfigStructure } from './validators.js';
import { createError } from './error-handler.js';

/**
 * Returns the absolute path to the configuration file in the user's home directory.
 *
 * @returns The full path to ~/.wfrc
 * @example
 * ```typescript
 * const path = getConfigPath();
 * // Returns: '/Users/username/.wfrc' (on macOS/Linux)
 * // Returns: 'C:\Users\username\.wfrc' (on Windows)
 * ```
 */
export function getConfigPath(): string {
  return join(homedir(), '.wfrc');
}

/**
 * Safely removes a temporary file, ignoring any errors.
 *
 * @param tempPath - Path to the temporary file to remove
 */
async function cleanupTempFile(tempPath: string): Promise<void> {
  try {
    await unlink(tempPath);
  } catch {
    // Ignore cleanup errors
  }
}

/**
 * Writes configuration data to a temporary file with secure permissions.
 *
 * @param tempPath - Path where the temporary file will be created
 * @param config - Configuration object to write
 */
async function writeConfigToTempFile(tempPath: string, config: Config): Promise<void> {
  await writeFile(tempPath, JSON.stringify(config, null, 2), {
    mode: CONFIG_FILE_PERMISSIONS,
    encoding: 'utf-8'
  });
}

/**
 * Saves the API key to the configuration file with atomic write operation.
 * Uses a temporary file and atomic rename to prevent corruption and race conditions.
 * File permissions are set to 0o600 (owner read/write only).
 *
 * @param apiKey - The Workflowy API key to save
 * @throws {Error} If file write, rename, or permission operation fails
 * @example
 * ```typescript
 * await saveConfig('my-api-key-123');
 * // Creates ~/.wfrc with permissions 600
 * ```
 */
export async function saveConfig(apiKey: string): Promise<void> {
  const configPath = getConfigPath();
  const config: Config = { apiKey };
  const tempPath = `${configPath}.tmp.${Date.now()}`;

  try {
    await writeConfigToTempFile(tempPath, config);
    await rename(tempPath, configPath);
  } catch (error) {
    await cleanupTempFile(tempPath);
    throw createError(ERROR_MESSAGES.CONFIG_SAVE_FAILED, error);
  }
}

/**
 * Parses and validates configuration file content.
 *
 * @param content - Raw JSON string from configuration file
 * @returns Validated configuration object
 * @throws {Error} If JSON is invalid or validation fails
 */
async function parseAndValidateConfig(content: string): Promise<Config> {
  const parsed = JSON.parse(content);

  const validationError = validateConfigStructure(parsed);
  if (validationError) {
    throw new Error(validationError);
  }

  return { apiKey: (parsed as { apiKey: string }).apiKey };
}

/**
 * Loads and validates the API key from the configuration file.
 * Returns null if the configuration file doesn't exist.
 *
 * @returns The API key if found and valid, null if file doesn't exist
 * @throws {Error} If file exists but is invalid or unreadable
 * @example
 * ```typescript
 * const apiKey = await loadConfig();
 * if (apiKey) {
 *   console.log('API key loaded successfully');
 * } else {
 *   console.log('No configuration file found');
 * }
 * ```
 */
export async function loadConfig(): Promise<string | null> {
  const configPath = getConfigPath();

  try {
    const content = await readFile(configPath, 'utf-8');
    const config = await parseAndValidateConfig(content);
    return config.apiKey || null;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
      return null;
    }
    throw createError(ERROR_MESSAGES.CONFIG_LOAD_FAILED, error);
  }
}
