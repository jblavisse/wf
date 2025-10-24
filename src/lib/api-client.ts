import type { ValidationResult } from '../types/index.js';
import { WORKFLOWY_API_BASE } from './constants.js';

export async function validateApiKey(apiKey: string): Promise<ValidationResult> {
  const API_ENDPOINT = `${WORKFLOWY_API_BASE}/nodes`;

  try {
    const response = await fetch(API_ENDPOINT, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      signal: AbortSignal.timeout(10000),
    });

    if (response.status === 200) {
      return { success: true };
    }

    if (response.status === 401 || response.status === 403) {
      return {
        success: false,
        error: 'Invalid API key. Please check your credentials.'
      };
    }

    return {
      success: false,
      error: `API returned unexpected status: ${response.status}`
    };
  } catch (error) {
    if (error instanceof Error) {
      if (error.name === 'TimeoutError' || error.name === 'AbortError') {
        return {
          success: false,
          error: 'Connection timeout. Please check your internet connection.'
        };
      }
      return {
        success: false,
        error: `Network error: ${error.message}`
      };
    }
    return {
      success: false,
      error: 'Unknown network error occurred'
    };
  }
}
