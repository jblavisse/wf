import { homedir } from 'node:os';
import { join } from 'node:path';
import { readFile, writeFile, rename, unlink } from 'node:fs/promises';
import type { Config } from '../types/index.js';

export function getConfigPath(): string {
  return join(homedir(), '.wfrc');
}

export async function saveConfig(apiKey: string): Promise<void> {
  const configPath = getConfigPath();
  const config: Config = { apiKey };
  const tempPath = `${configPath}.tmp.${Date.now()}`;

  try {
    // Write to temp file with secure permissions
    await writeFile(tempPath, JSON.stringify(config, null, 2), {
      mode: 0o600,
      encoding: 'utf-8'
    });

    // Atomic rename
    await rename(tempPath, configPath);
  } catch (error) {
    // Clean up temp file if it exists
    try {
      await unlink(tempPath);
    } catch {
      // Ignore cleanup errors
    }

    if (error instanceof Error) {
      throw new Error(`Failed to save config: ${error.message}`);
    }
    throw new Error('Failed to save config: Unknown error');
  }
}

export async function loadConfig(): Promise<string | null> {
  const configPath = getConfigPath();

  try {
    const content = await readFile(configPath, 'utf-8');
    const parsed = JSON.parse(content);

    // Validate JSON structure
    if (!parsed || typeof parsed !== 'object') {
      throw new Error('Invalid config format: not an object');
    }

    // Prevent prototype pollution
    if ('__proto__' in parsed || 'constructor' in parsed || 'prototype' in parsed) {
      throw new Error('Invalid config: suspicious properties detected');
    }

    // Validate apiKey field
    if (typeof parsed.apiKey !== 'string') {
      throw new Error('Invalid config: apiKey must be a string');
    }

    const config: Config = { apiKey: parsed.apiKey };
    return config.apiKey || null;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
      return null;
    }
    if (error instanceof Error) {
      throw new Error(`Failed to load config: ${error.message}`);
    }
    throw new Error('Failed to load config: Unknown error');
  }
}
