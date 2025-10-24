import { password, confirm } from '@inquirer/prompts';
import chalk from 'chalk';
import { loadConfig, saveConfig } from '../lib/config-manager.js';
import { validateApiKey } from '../lib/api-client.js';

export async function configCommand(): Promise<void> {
  try {
    const existingKey = await loadConfig();

    if (existingKey) {
      const shouldOverwrite = await confirm({
        message: 'Configuration file already exists. Do you want to overwrite it?',
        default: false,
      });

      if (!shouldOverwrite) {
        console.log(chalk.yellow('Configuration cancelled.'));
        return;
      }
    }

    let isValid = false;
    let attempts = 0;
    const MAX_ATTEMPTS = 3;

    while (!isValid && attempts < MAX_ATTEMPTS) {
      const apiKey = await password({
        message: 'Enter your Workflowy API key:',
        mask: '*',
        validate: (input: string) => {
          if (!input || input.trim().length === 0) {
            return 'API key cannot be empty';
          }
          return true;
        },
      });

      const trimmedKey = apiKey.trim();

      console.log(chalk.gray('Validating API key...'));

      const result = await validateApiKey(trimmedKey);

      if (result.success) {
        await saveConfig(trimmedKey);
        console.log(chalk.green('✓ API key configured successfully'));
        isValid = true;
      } else {
        attempts++;
        console.log(chalk.red(`✗ ${result.error}`));

        if (attempts < MAX_ATTEMPTS) {
          const shouldRetry = await confirm({
            message: 'Would you like to try again?',
            default: true,
          });

          if (!shouldRetry) {
            console.log(chalk.yellow('Configuration cancelled.'));
            return;
          }
        } else {
          console.log(chalk.red('Maximum attempts reached. Configuration failed.'));
          process.exit(1);
        }
      }
    }
  } catch (error) {
    if (error instanceof Error) {
      console.error(chalk.red(`Error: ${error.message}`));
    } else {
      console.error(chalk.red('An unknown error occurred'));
    }
    process.exit(1);
  }
}
