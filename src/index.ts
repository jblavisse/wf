#!/usr/bin/env node

/**
 * Main entry point for the Workflowy CLI.
 * Sets up Commander.js and registers available commands.
 */

import { Command } from 'commander';
import { configCommand } from './commands/config.js';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { DEFAULT_CLI_DESCRIPTION, DEFAULT_CLI_VERSION, ERROR_MESSAGES } from './lib/constants.js';
import { getErrorMessage } from './lib/error-handler.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

/**
 * Reads and parses the package.json file.
 *
 * @returns The parsed package.json object
 */
async function getPackageJson() {
  const packagePath = join(__dirname, '../package.json');
  const content = await readFile(packagePath, 'utf-8');
  return JSON.parse(content);
}

/**
 * Configures the Commander.js program with commands and metadata.
 *
 * @param pkg - Package metadata containing description and version
 * @returns Configured Commander program instance
 */
function setupProgram(pkg: { description?: string; version?: string }): Command {
  const program = new Command();

  program
    .name('wf')
    .description(pkg.description || DEFAULT_CLI_DESCRIPTION)
    .version(pkg.version || DEFAULT_CLI_VERSION);

  program
    .command('config')
    .description('Configure Workflowy API key')
    .action(configCommand);

  return program;
}

/**
 * Main application entry point.
 * Initializes the CLI and handles top-level errors.
 */
async function main() {
  try {
    const pkg = await getPackageJson();
    const program = setupProgram(pkg);
    await program.parseAsync(process.argv);
  } catch (error) {
    const message = getErrorMessage(error);
    console.error(`${ERROR_MESSAGES.FATAL_ERROR}: ${message}`);
    process.exit(1);
  }
}

main();
