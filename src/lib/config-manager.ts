import { homedir } from 'node:os';
import { join } from 'node:path';
import { readFile, writeFile, chmod } from 'node:fs/promises';
import type { Config } from '../types/index.js';

export function getConfigPath(): string {
  return join(homedir(), '.wfrc');
}

export async function saveConfig(apiKey: string): Promise<void> {
  const configPath = getConfigPath();
  const config: Config = { apiKey };

  try {
    await writeFile(configPath, JSON.stringify(config, null, 2), 'utf-8');
    await chmod(configPath, 0o600);
  } catch (error) {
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
    const config: Config = JSON.parse(content);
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
