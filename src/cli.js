#!/usr/bin/env node

/**
 * Writing Agent CLI
 * Drafts in your voice and checks for AI writing patterns
 * 
 * Usage:
 *   ghost check post.md --strict
 *   ghost write --type linkedin --topic "Why ROAS is a vanity metric"
 *   ghost check --file article.md
 *   ghost benchmark --file article.md --detectors gptzero,pangram
 *   ghost profile list
 */

import { Command } from 'commander';
import chalk from 'chalk';
import ora from 'ora';
import fs from 'fs';
import { Buffer } from 'node:buffer';
import { GhostProtocol } from './ghost.js';
import { loadConfig } from './utils/config.js';
import { QARunner } from './checks/index.js';
import { WriterAgent } from './agents/writer-agent.js';
import { TextAnalyzer } from './utils/text-analysis.js';
import { toDocxBuffer } from './utils/docx-export.js';
import { craftNotesFor, loadCraftNotes } from './utils/craft-notes.js';
import { benchmarkFile, benchmarkTargets } from './benchmark.js';

const { version: VERSION } = JSON.parse(
  fs.readFileSync(new URL('../package.json', import.meta.url), 'utf8')
);
const OUTPUT_FORMATS = ['markdown', 'docx', 'html', 'txt'];

const program = new Command();

// ──────────────────────────────────────────────
// Banner
// ──────────────────────────────────────────────
function showBanner() {
  console.log(chalk.cyan(`
  ██╗    ██╗██████╗ ██╗████████╗██╗███╗   ██╗ ██████╗ 
  ██║    ██║██╔══██╗██║╚══██╔══╝██║████╗  ██║██╔════╝ 
  ██║ █╗ ██║██████╔╝██║   ██║   ██║██╔██╗ ██║██║  ███╗
  ██║███╗██║██╔══██╗██║   ██║   ██║██║╚██╗██║██║   ██║
  ╚███╔███╔╝██║  ██║██║   ██║   ██║██║ ╚████║╚██████╔╝
   ╚══╝╚══╝ ╚═╝  ╚═╝╚═╝   ╚═╝   ╚═╝╚═╝  ╚═══╝ ╚═════╝ 
               █████╗  ██████╗ ███████╗███╗   ██╗████████╗
              ██╔══██╗██╔════╝ ██╔════╝████╗  ██║╚══██╔══╝
              ███████║██║  ███╗█████╗  ██╔██╗ ██║   ██║   
              ██╔══██║██║   ██║██╔══╝  ██║╚██╗██║   ██║   
              ██║  ██║╚██████╔╝███████╗██║ ╚████║   ██║   
              ╚═╝  ╚═╝ ╚═════╝ ╚══════╝╚═╝  ╚═══╝   ╚═╝   
  `));
  console.log(chalk.gray(`  Writing Agent v${VERSION} — Powered by Ghost Protocol`));
  console.log(chalk.gray(`  github.com/itallstartedwithaidea/writing-agent\n`));
}

// ──────────────────────────────────────────────
// WRITE Command
// ──────────────────────────────────────────────
program
  .command('write')
  .description('Generate content through the full 5-stage Ghost Protocol pipeline')
  .requiredOption('--type <type>', 'Content type: blog, linkedin, reddit, reddit-comment, substack, whitepaper, email, instagram, facebook, twitter, website, reply')
  .option('--topic <topic>', 'Topic or brief for the content')
  .option('--context <context>', 'Your facts, numbers, sources and stories. The draft uses nothing it isn\'t given.')
  .option('--context-file <path>', 'Read the context from a text file')
  .option('--sample-file <path>', 'Text file of your own writing, so the draft can follow how you really sound')
  .option('--tone <tone>', 'Override tone: casual, professional, technical, persuasive')
  .option('--length <words>', 'Target word count', value => Number.parseInt(value, 10))
  .option('--voice <profile>', 'Voice profile name', 'john-williams')
  .option('--output <format>', 'Output format: markdown, docx, html, txt', 'markdown')
  .option('--output-file <path>', 'Save to file path')
  .option('--no-qa', 'Skip QA checks (not recommended)')
  .option('--no-detect', 'Skip multi-detector validation')
  .option('--verbose', 'Show all QA check results')
  .option('--dry-run', 'Show execution plan without generating')
  .action(async (opts) => {
    showBanner();
    if (!OUTPUT_FORMATS.includes(opts.output)) {
      console.log(chalk.red(`Error: --output must be one of: ${OUTPUT_FORMATS.join(', ')}`));
      process.exit(1);
    }
    if (opts.output === 'docx' && !opts.outputFile) {
      console.log(chalk.red('Error: --output docx needs --output-file, for example --output-file report.docx'));
      process.exit(1);
    }

    const config = loadConfig();
    const ghost = new GhostProtocol(config);

    if (opts.dryRun) {
      console.log(chalk.yellow('\n📋 Dry Run — Execution Plan:\n'));
      console.log(chalk.white(`  Content Type:  ${opts.type}`));
      console.log(chalk.white(`  Topic:         ${opts.topic || '(interactive)'}`));
      console.log(chalk.white(`  Voice:         ${opts.voice}`));
      console.log(chalk.white(`  Output:        ${opts.output}`));
      console.log(chalk.white(`  QA Enabled:    ${opts.qa !== false}`));
      console.log(chalk.white(`  Detection:     ${opts.detect !== false}`));
      console.log(chalk.gray('\n  Pipeline: Profile → Write → QA → Adapt → Polish'));
      return;
    }

    if (!opts.topic) {
      console.log(chalk.red('Error: --topic is required. What should I write about?'));
      process.exit(1);
    }

    if (opts.contextFile) {
      opts.context = [opts.context, fs.readFileSync(opts.contextFile, 'utf8')].filter(Boolean).join('\n\n');
    }

    const sample = opts.sampleFile ? fs.readFileSync(opts.sampleFile, 'utf8').trim() : undefined;

    const spinner = ora('Stage 1: Loading content profile...').start();

    try {
      // Stage 1: Profile
      spinner.text = 'Stage 1: Loading content profile & voice...';
      const profile = await ghost.profileAgent.execute({
        type: opts.type,
        topic: opts.topic,
        context: opts.context,
        sample,
        tone: opts.tone,
        voice: opts.voice,
        length: opts.length
      });
      spinner.succeed('Stage 1: Content profile loaded');

      // Stage 2: Write
      spinner.start('Stage 2: Writing the draft...');
      let content = await ghost.writerAgent.execute(profile);
      spinner.succeed('Stage 2: Content generated');

      // Stage 3: QA
      if (opts.qa !== false) {
        spinner.start('Stage 3: Running the 40 checks...');
        let qaResult = await ghost.qaAgent.execute(content, profile);
        let loops = 0;
        const maxLoops = config.qa?.max_revision_loops || 3;

        while (!qaResult.passed && loops < maxLoops) {
          loops++;
          spinner.text = `Stage 3: QA revision loop ${loops}/${maxLoops}...`;
          content = await ghost.writerAgent.revise(content, qaResult.failures);
          qaResult = await ghost.qaAgent.execute(content, profile);
        }

        if (qaResult.passed) {
          spinner.succeed(`Stage 3: QA passed (${qaResult.score}/${qaResult.measured} checks) ${loops > 0 ? `after ${loops} revision(s)` : ''}`);
        } else {
          spinner.warn(`Stage 3: QA partially passed (${qaResult.score}/${qaResult.measured}) — ${qaResult.failures.length} issues remain`);
        }

        if (opts.verbose) {
          console.log(chalk.gray('\n  QA Details:'));
          qaResult.checks.forEach(c => {
            const icon = c.status === 'pass' ? chalk.green('✓') : c.status === 'info' ? chalk.gray('i') : c.status === 'soft_fail' ? chalk.yellow('~') : chalk.red('✗');
            console.log(`    ${icon} #${c.number}: ${c.name} — ${c.status}`);
          });
          console.log('');
        }
      }

      // Stage 4: Platform Adaptation
      spinner.start('Stage 4: Adapting for platform...');
      const adapted = await ghost.adapterAgent.execute(content, profile, opts.output);
      spinner.succeed(`Stage 4: Adapted for ${opts.type} (${opts.output} format)`);

      // Stage 5: Polish
      spinner.start('Stage 5: Cleaning up spacing...');
      const final = await ghost.polishAgent.execute(adapted, profile);
      spinner.succeed('Stage 5: Polish complete');

      // Detection Check
      if (opts.detect !== false && config.detectors?.enabled) {
        spinner.start('Running multi-detector validation...');
        const detection = await ghost.detectCheck(final.text);
        if (detection.allPassed) {
          spinner.succeed(`Detection: All clear — ${detection.results.map(r => `${r.name}: ${r.score}%`).join(', ')}`);
        } else {
          spinner.warn(`Detection: Some flags — ${detection.results.map(r => `${r.name}: ${r.score}%`).join(', ')}`);
        }
      }

      // Output
      console.log(chalk.cyan('\n═══════════════════════════════════════════════'));
      console.log(chalk.cyan.bold('  OUTPUT'));
      console.log(chalk.cyan('═══════════════════════════════════════════════\n'));

      if (opts.outputFile) {
        fs.writeFileSync(opts.outputFile, opts.output === 'docx' ? await toDocxBuffer(final.text) : final.text);
        console.log(chalk.green(`Saved to ${opts.outputFile}`));
      } else {
        console.log(final.text);
      }

      // Stats
      const stats = TextAnalyzer.quickStats(final.text);
      console.log(chalk.gray(`\n  Words: ${stats.wordCount} | Sentences: ${stats.sentenceCount} | Avg sentence length: ${stats.avgSentenceLength} | Sentence length StdDev: ${stats.sentenceLengthStdev}`));

    } catch (err) {
      spinner.fail(`Error: ${err.message}`);
      if (opts.verbose) console.error(err);
      process.exit(1);
    }
  });

// ──────────────────────────────────────────────
// CHECK Command
// ──────────────────────────────────────────────
program
  .command('check')
  .description('Check text for AI writing patterns. Reads files, --text, or a pipe.')
  .argument('[files...]', 'Files to check (use - for stdin)')
  .option('--file <path>', 'Path to a text file')
  .option('--text <text>', 'Inline text to check')
  .option('--report <format>', 'Report format: summary, json', 'summary')
  .option('--strict', 'Exit with code 1 if any file fails (for CI and git hooks)')
  .option('--quiet', 'Print only the result line per file')
  .option('--fix', 'Ask the model to fix the failed checks and print the revised text (needs an API key)')
  .option('--output-file <path>', 'Save the JSON report to a file')
  .action(async (files, opts) => {
    const json = opts.report === 'json';
    const inputs = await checkInputs(files, opts);
    if (inputs.length === 0) {
      console.error(chalk.red('Error: give a file, --text, or pipe text in. Example: ghost check post.md'));
      process.exit(1);
    }
    if (!json && !opts.quiet) showBanner();

    const config = loadConfig();
    const qa = new QARunner(config);
    const reports = [];
    let anyFailed = false;

    for (const input of inputs) {
      try {
        const result = await qa.runAll(input.text);
        reports.push({ source: input.source, ...result });
        if (!result.passed) anyFailed = true;
        if (json) continue;

        const verdict = result.passed ? chalk.green.bold('PASS') : chalk.red.bold('FAIL');
        const line = `${verdict} ${input.source}: ${result.score}/${result.measured} measured checks pass, ${result.hardFails} hard fails, ${result.softFails} soft fails`;
        if (opts.quiet) {
          console.log(line);
          continue;
        }
        console.log(chalk.cyan('\n═══════════════════════════════════════════════'));
        console.log(chalk.cyan.bold(`  QA REPORT: ${input.source}`));
        console.log(chalk.cyan('═══════════════════════════════════════════════\n'));
        console.log(`  ${line}`);
        console.log(chalk.gray('  i = reminder only, not scored\n'));
        result.checks.forEach(c => {
          const icon = c.status === 'pass' ? chalk.green('✓') :
                       c.status === 'info' ? chalk.gray('i') :
                       c.status === 'soft_fail' ? chalk.yellow('~') :
                       chalk.red('✗');
          const detail = c.detail ? chalk.gray(` — ${c.detail}`) : '';
          console.log(`  ${icon} #${String(c.number).padStart(2, '0')}: ${c.name}${detail}`);
        });

        if (opts.fix && result.failures.length > 0) {
          const spinner = ora('Revising the failed checks...').start();
          const revised = await new WriterAgent(config).revise({ text: input.text, metadata: {} }, result.failures);
          spinner.succeed('Revised');
          console.log('\n' + revised.text);
        }
      } catch (err) {
        console.error(chalk.red(`Error in ${input.source}: ${err.message}`));
        process.exit(2);
      }
    }

    if (json) {
      const out = JSON.stringify(reports.length === 1 ? reports[0] : reports, null, 2);
      if (opts.outputFile) fs.writeFileSync(opts.outputFile, out);
      else console.log(out);
    }
    if (opts.strict && anyFailed) process.exit(1);
  });

async function readStdin() {
  const chunks = [];
  for await (const chunk of process.stdin) chunks.push(chunk);
  return Buffer.concat(chunks).toString('utf-8');
}

async function checkInputs(files, opts) {
  const inputs = [];
  if (opts.text) inputs.push({ source: '--text', text: opts.text });
  const paths = [...(opts.file ? [opts.file] : []), ...(files || [])];
  for (const p of paths) {
    if (p === '-') inputs.push({ source: 'stdin', text: await readStdin() });
    else inputs.push({ source: p, text: fs.readFileSync(p, 'utf-8') });
  }
  if (inputs.length === 0 && !process.stdin.isTTY) {
    const text = await readStdin();
    if (text.trim()) inputs.push({ source: 'stdin', text });
  }
  return inputs;
}

// ──────────────────────────────────────────────
// BENCHMARK Command
// ──────────────────────────────────────────────
program
  .command('benchmark')
  .description('Score a file or a folder of files with the QA system')
  .option('--file <path>', 'Content file to benchmark')
  .option('--dir <path>', 'Directory of .md and .txt files')
  .action(async (opts) => {
    showBanner();
    const targets = benchmarkTargets(opts);
    if (targets.length === 0) {
      console.log(chalk.red('Error: Provide --file, or --dir with .md or .txt files in it'));
      process.exit(1);
    }
    for (const target of targets) await benchmarkFile(target);
  });

// ──────────────────────────────────────────────
// PROFILE Command
// ──────────────────────────────────────────────
program
  .command('profile')
  .description('Manage voice profiles')
  .argument('[action]', 'list or show', 'list')
  .argument('[name]', 'Profile name')
  .action(async (action, name) => {
    showBanner();
    const config = loadConfig();

    switch (action) {
      case 'list': {
        console.log(chalk.cyan('Available Voice Profiles:\n'));
        const profiles = config.voiceProfiles || {};
        Object.entries(profiles).forEach(([key, p]) => {
          console.log(`  ${chalk.green('●')} ${chalk.bold(key)} — ${p.name || key}`);
          console.log(chalk.gray(`    ${p.background || 'No description'}\n`));
        });
        break;
      }
      case 'show': {
        if (!name) { console.log(chalk.red('Provide profile name')); return; }
        const prof = config.voiceProfiles?.[name];
        if (prof) {
          console.log(chalk.cyan(`Profile: ${name}\n`));
          console.log(JSON.stringify(prof, null, 2));
        } else {
          console.log(chalk.red(`Profile "${name}" not found`));
        }
        break;
      }
      default:
        console.log(chalk.red(`Unknown action "${action}". Use list or show. To add a profile, edit config/voice-profiles.yaml.`));
        process.exitCode = 1;
    }
  });

// ──────────────────────────────────────────────
// CRAFT Command
// ──────────────────────────────────────────────
program
  .command('craft')
  .description('Show writing moves from public-domain authors, with a short example of each')
  .argument('[type]', 'Content type, to see only the notes used for it')
  .action((type) => {
    const notes = type ? craftNotesFor(type) : loadCraftNotes();
    for (const n of notes) {
      console.log(chalk.bold(`\n${n.id}`));
      console.log(`  ${n.move}`);
      console.log(chalk.gray(`  "${n.example}"\n  ${n.author}, ${n.work}. ${n.source}`));
    }
  });

// ──────────────────────────────────────────────
// VERSION & HELP
// ──────────────────────────────────────────────
program
  .name('ghost')
  .version(VERSION)
  .description('Writing Agent — Powered by Ghost Protocol');

if (process.argv.length > 2) {
  program.parse(process.argv);
} else {
  showBanner();
  program.outputHelp();
}
