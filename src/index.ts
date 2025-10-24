#!/usr/bin/env node

import { Command } from 'commander';
import { configCommand } from './commands/config.js';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

async function getPackageJson() {
  const packagePath = join(__dirname, '../package.json');
  const content = await readFile(packagePath, 'utf-8');
  return JSON.parse(content);
}

async function main() {
  try {
    const pkg = await getPackageJson();

    const program = new Command();

    program
      .name('wf')
      .description(pkg.description || 'Workflowy CLI')
      .version(pkg.version || '0.1');

    program
      .command('config')
      .description('Configure Workflowy API key')
      .action(configCommand);

    await program.parseAsync(process.argv);
  } catch (error) {
    if (error instanceof Error) {
      console.error(`Fatal error: ${error.message}`);
    } else {
      console.error('An unexpected error occurred');
    }
    process.exit(1);
  }
}

main();
