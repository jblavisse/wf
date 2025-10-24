/**
 * Type definitions for the Workflowy CLI.
 */

/**
 * Result of an API key validation attempt.
 */
export interface ValidationResult {
  /** Whether the validation succeeded */
  success: boolean;
  /** Error message if validation failed */
  error?: string;
}

/**
 * Configuration file structure.
 */
export interface Config {
  /** The Workflowy API key */
  apiKey: string;
}
