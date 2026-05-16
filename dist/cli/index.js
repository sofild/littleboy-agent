import { Command } from 'commander';
import chalk from 'chalk';
import { intro, outro, isCancel } from '@clack/prompts';
import * as readline from 'readline';
import { AgentHarness } from '../core/harness.js';
import { getDefaultTools } from '../tools/index.js';
import { EvolutionManager } from '../evolution/manager.js';
import * as dotenv from 'dotenv';
dotenv.config();
const program = new Command();
program
    .name('littleboy-agent')
    .description('A powerful universal AI agent')
    .version('1.0.0');
const createHarness = (options) => {
    const apiKey = process.env.MODEL_API_KEY;
    const baseURL = process.env.MODEL_BASE_URL;
    if (!apiKey) {
        console.error(chalk.red('Error: MODEL_API_KEY environment variable not set'));
        console.log(chalk.gray('Please set MODEL_API_KEY in your .env file'));
        process.exit(1);
    }
    const config = {
        model: options.model,
        maxTokens: 4096,
        temperature: parseFloat(options.temperature),
        permissionMode: options.permission,
        workingDirectory: options.directory || process.cwd(),
        skills: [],
        mcpServers: [],
        hooks: [],
        memoryEnabled: true,
        autoCompact: true,
        maxTurns: 100,
    };
    const harness = new AgentHarness({ apiKey, baseURL }, config);
    const tools = getDefaultTools();
    for (const tool of tools) {
        harness.registerTool(tool);
    }
    return harness;
};
program
    .option('-m, --model <model>', 'Model to use', process.env.DEFAULT_MODEL || 'gpt-4')
    .option('-t, --temperature <temp>', 'Temperature', '0.7')
    .option('-p, --permission <mode>', 'Permission mode', 'default')
    .option('-d, --directory <dir>', 'Working directory', process.cwd())
    .action(async (options) => {
    const apiKey = process.env.MODEL_API_KEY;
    if (!apiKey) {
        console.error(chalk.red('Error: MODEL_API_KEY environment variable not set'));
        console.log(chalk.gray('Please set MODEL_API_KEY in your .env file'));
        process.exit(1);
    }
    intro(chalk.green('🤖 LittleBoy Agent'));
    console.log(chalk.gray('Type "exit" or "quit" to end the session'));
    console.log(chalk.gray('Type "help" for available commands'));
    console.log();
    const harness = createHarness(options);
    const evolution = new EvolutionManager();
    let sessionId;
    const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout,
        prompt: '',
    });
    const askQuestion = () => {
        return new Promise((resolve) => {
            console.log(chalk.blue('\nYou:'));
            process.stdout.write(chalk.cyan('> '));
            rl.question('', (answer) => {
                resolve(answer);
            });
        });
    };
    while (true) {
        const result = await askQuestion();
        if (isCancel(result)) {
            outro(chalk.green('Goodbye! 👋'));
            rl.close();
            process.exit(0);
        }
        const input = result.trim();
        if (!input)
            continue;
        if (input.toLowerCase() === 'exit' || input.toLowerCase() === 'quit') {
            outro(chalk.green('Goodbye! 👋'));
            rl.close();
            process.exit(0);
        }
        if (input.toLowerCase() === 'help') {
            console.log(chalk.yellow('Available commands:'));
            console.log('  exit, quit  - End the session');
            console.log('  help        - Show this help');
            console.log('  status      - Show agent status');
            console.log('  tools       - List available tools');
            console.log();
            continue;
        }
        if (input.toLowerCase() === 'status') {
            const state = harness.getState();
            console.log(chalk.cyan('Agent Status:'));
            console.log(`  Running: ${state.isRunning}`);
            console.log(`  Turn Count: ${state.turnCount}`);
            console.log();
            continue;
        }
        if (input.toLowerCase() === 'tools') {
            console.log(chalk.cyan('Available Tools:'));
            console.log();
            continue;
        }
        try {
            if (sessionId) {
                await harness.sendMessage(sessionId, input);
            }
            else {
                sessionId = await harness.start(input);
            }
            await evolution.learnFromInteraction(input, 'success', true, 0);
        }
        catch (error) {
            console.error(chalk.red('Error:'), error instanceof Error ? error.message : 'Unknown error');
            await evolution.learnFromInteraction(input, 'failed', false, 0);
        }
        console.log();
    }
});
program
    .command('run <prompt>')
    .description('Run a single prompt')
    .option('-m, --model <model>', 'Model to use', process.env.DEFAULT_MODEL || 'gpt-4')
    .option('-t, --temperature <temp>', 'Temperature', '0.7')
    .action(async (prompt, options) => {
    const apiKey = process.env.MODEL_API_KEY;
    if (!apiKey) {
        console.error(chalk.red('Error: MODEL_API_KEY environment variable not set'));
        process.exit(1);
    }
    const harness = createHarness(options);
    try {
        await harness.start(prompt);
    }
    catch (error) {
        console.error(chalk.red('Error:'), error instanceof Error ? error.message : 'Unknown error');
        process.exit(1);
    }
});
program.parse();
//# sourceMappingURL=index.js.map