/**
 * Application-wide constants for the Workflowy CLI.
 * Includes API configuration, validation rules, and error messages.
 */

// API Configuration

/** Base URL for the Workflowy API v1 */
export const WORKFLOWY_API_BASE = 'https://beta.workflowy.com/api/v1';

/** Full endpoint URL for the nodes API */
export const API_NODES_ENDPOINT = `${WORKFLOWY_API_BASE}/nodes`;

/** Timeout in milliseconds for API requests (10 seconds) */
export const API_TIMEOUT_MS = 10000;

// Configuration File

/** File permissions for the config file (owner read/write only) */
export const CONFIG_FILE_PERMISSIONS = 0o600;

// Retry Configuration

/** Maximum number of retry attempts for API key validation */
export const MAX_RETRY_ATTEMPTS = 3;

/** Backoff delays in milliseconds for each retry attempt [0s, 2s, 5s] */
export const RETRY_BACKOFF_DELAYS = [0, 2000, 5000] as const;

// API Key Validation

/** Minimum allowed length for API keys */
export const API_KEY_MIN_LENGTH = 20;

/** Maximum allowed length for API keys */
export const API_KEY_MAX_LENGTH = 512;

/** Regex pattern for valid API key characters (alphanumeric, dash, underscore) */
export const API_KEY_REGEX = /^[a-zA-Z0-9_-]+$/;

/** Regex pattern to detect control characters */
export const CONTROL_CHAR_REGEX = /[\x00-\x1F\x7F]/;

// CLI Defaults

/** Default CLI description when package.json is unavailable */
export const DEFAULT_CLI_DESCRIPTION = 'Workflowy CLI';

/** Default CLI version when package.json is unavailable */
export const DEFAULT_CLI_VERSION = '0.1';

// Error Messages

/** Standardized error messages used throughout the application */
export const ERROR_MESSAGES = {
  API_KEY_EMPTY: 'API key cannot be empty',
  API_KEY_INVALID_LENGTH: 'API key length is invalid',
  API_KEY_INVALID_CHARS: 'API key contains invalid characters',
  API_KEY_CONTROL_CHARS: 'API key contains invalid control characters',
  API_KEY_INVALID: 'Invalid API key. Please check your credentials.',
  API_KEY_VALIDATION_FAILED: 'Unable to validate API key. Please try again later.',
  CONNECTION_TIMEOUT: 'Connection timeout. Please check your internet connection.',
  CONNECTION_FAILED: 'Connection failed. Please check your internet connection and try again.',
  NETWORK_ERROR: 'Unknown network error occurred',
  CONFIG_SAVE_FAILED: 'Failed to save config',
  CONFIG_LOAD_FAILED: 'Failed to load config',
  CONFIG_INVALID_FORMAT: 'Invalid config format: not an object',
  CONFIG_SUSPICIOUS_PROPS: 'Invalid config: suspicious properties detected',
  CONFIG_INVALID_API_KEY: 'Invalid config: apiKey must be a string',
  UNKNOWN_ERROR: 'Unknown error',
  MAX_ATTEMPTS_REACHED: 'Maximum attempts reached. Configuration failed.',
  FATAL_ERROR: 'Fatal error',
  UNEXPECTED_ERROR: 'An unexpected error occurred',
} as const;
