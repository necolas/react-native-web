#!/usr/bin/env node

import childProcess, { type ExecSyncOptions } from 'node:child_process';
import fs from 'node:fs';
import { stdin, stdout } from 'node:process';
import { createInterface } from 'node:readline/promises';

type InputOptions = {
  hidden?: boolean;
  validate?: (value: string) => string | undefined;
};

const execSync = (
  command: string,
  options: Omit<ExecSyncOptions, 'encoding'> = {}
) =>
  childProcess.execSync(command, {
    stdio: 'inherit',
    ...options,
    encoding: 'utf-8'
  });

try {
  execSync('pnpm whoami', { stdio: 'ignore' });
} catch {
  console.error('You must be logged in to npm. Run `pnpm login` first.');
  process.exit(1);
}

if (execSync('git status --porcelain', { stdio: 'pipe' }).trim() !== '') {
  console.error('A release needs a clean git working tree.');
  process.exit(1);
}

const { version: currentVersion }: { version: string } = JSON.parse(
  fs.readFileSync('packages/react-native-web/package.json', {
    encoding: 'utf-8'
  })
);

const releaseTypes = {
  canary: {
    distTag: 'canary'
  },
  rc: {
    distTag: 'next',
    example: '0.89.0-rc.0',
    pattern: /^\d+\.\d+\.\d+-rc\.\d+$/
  },
  stable: {
    distTag: 'latest',
    example: '0.89.0',
    pattern: /^\d+\.\d+\.\d+$/
  }
};

type ReleaseType = keyof typeof releaseTypes;

const readLine = async (message: string, hidden: boolean): Promise<string> => {
  if (!hidden) {
    // An open interface blocks Ctrl+C in the commands run between questions
    const readline = createInterface({ input: stdin, output: stdout });

    try {
      return await readline.question(`${message} `);
    } finally {
      readline.close();
    }
  }

  // Shows a * for each typed character
  return new Promise((resolve, reject) => {
    let value = '';

    const end = () => {
      stdin.off('data', onData);
      stdin.setRawMode(false);
      stdin.pause();
    };

    const onData = (chunk: string) => {
      // oxlint-disable-next-line no-control-regex - strips arrow keys
      for (const char of chunk.replace(/\u001b\[[\d;]*[A-Za-z~]/g, '')) {
        if (char >= ' ' && char !== '\u007f') {
          value += char;
          stdout.write('*');
        } else if (char === '\r' || char === '\n') {
          end();
          stdout.write('\n');
          resolve(value);
        } else if (char === '\u0003') {
          end();
          reject(new DOMException('Aborted with Ctrl+C', 'AbortError'));
        } else if (char === '\u007f' || char === '\b') {
          if (value !== '') {
            value = value.slice(0, -1);
            stdout.write('\b \b');
          }
        }
      }
    };

    stdout.write(`${message} `);

    stdin.setRawMode(true);
    stdin.setEncoding('utf-8');
    stdin.resume();
    stdin.on('data', onData);
  });
};

const prompt = {
  input: async (
    message: string,
    { hidden = false, validate }: InputOptions = {}
  ): Promise<string> => {
    const answer = (await readLine(message, hidden)).trim();
    const error = validate?.(answer);

    if (error != null) {
      console.error(error);
      return prompt.input(message, { hidden, validate });
    }

    return answer;
  },

  select: async <T extends string>(
    message: string,
    choices: { label: string; value: T }[]
  ): Promise<T> => {
    for (const [index, { label }] of choices.entries()) {
      console.log(`${index + 1}. ${label}`);
    }

    const answer = await prompt.input(`${message} [1-${choices.length}]:`, {
      validate: (value) => {
        if (choices[Number(value) - 1] == null) {
          return 'Invalid choice.';
        }
      }
    });

    const choice = choices[Number(answer) - 1];

    if (choice == null) {
      throw new Error('Invalid choice.');
    }

    return choice.value;
  },

  confirm: async (message: string): Promise<boolean> => {
    const answer = await prompt.input(`${message} [y/N]`);
    return answer.toLowerCase() === 'y';
  }
};

const main = async () => {
  console.log(`Current version: ${currentVersion}`);

  const type = await prompt.select(
    'Release type',
    Object.entries(releaseTypes).map(([value, { distTag }]) => ({
      value: value as ReleaseType,
      label: `${value} (npm tag: ${distTag})`
    }))
  );

  const { distTag } = releaseTypes[type];
  let version: string;

  if (type === 'canary') {
    // 0.89.0 -> 0.90.0, 0.89.0-rc.0 -> 0.90.0
    const [, major, minor] = currentVersion.match(/^(\d+)\.(\d+)\./) ?? [];
    const base = `${major}.${Number(minor) + 1}.0`;
    const date = new Date().toISOString().slice(0, 10).replaceAll('-', '');

    const sha = execSync('git rev-parse --short=7 HEAD', {
      stdio: 'pipe'
    }).trim();

    version = `${base}-canary-${date}-${sha}`;
  } else {
    const { example, pattern } = releaseTypes[type];

    version = await prompt.input('Version:', {
      validate: (value) => {
        if (!pattern.test(value)) {
          return `Invalid ${type} version. Expected a version like ${example}.`;
        }
      }
    });
  }

  const confirmed = await prompt.confirm(
    `Publish react-native-web@${version} with npm tag "${distTag}"?`
  );

  if (!confirmed) {
    console.log('Aborted.');
    process.exit(0);
  }

  execSync('pnpm test');

  // Ctrl+C makes execSync throw, so the finally block still runs
  process.on('SIGINT', () => {});

  let publishStarted = false;

  try {
    execSync(
      `pnpm -r --filter './packages/*react-native-web*' version ${version} --no-git-checks`
    );

    // The docs show the version, so build after the version change
    execSync('pnpm clean');

    // Also builds react-native-web and the examples app
    execSync('pnpm --filter react-native-web-docs build');

    const oneTimeCode = await prompt.input('npm one-time password:', {
      hidden: true,
      validate: (value) => {
        if (value === '') {
          return 'The one-time password is required.';
        }
      }
    });

    publishStarted = true;

    execSync(
      `pnpm -r publish --tag ${distTag} --otp ${oneTimeCode} --no-git-checks`
    );
  } catch (error) {
    if (publishStarted && type !== 'canary') {
      console.error(
        `The version changes are kept. Run \`pnpm -r publish --tag ${distTag} --no-git-checks\` to publish the missing packages, then commit and tag ${version}.`
      );
    }

    throw error;
  } finally {
    // Once the publish starts, keep the rc and stable versions
    if (type === 'canary' || !publishStarted) {
      execSync('git checkout -- .');
    }
  }

  // Commit and tag only after a successful publish
  if (type !== 'canary') {
    execSync('git add .');
    execSync(`git commit -m "${version}" --no-verify`);
    execSync(`git tag -fam ${version} "${version}"`);
    execSync('git push --tags origin master');
  }

  // Deploy the docs to GitHub Pages
  if (type === 'stable') {
    execSync('git fetch origin gh-pages');
    execSync('git checkout -B gh-pages FETCH_HEAD');

    try {
      fs.rmSync('docs', { recursive: true, force: true });
      fs.renameSync('packages/react-native-web-docs/dist', 'docs');

      execSync('git add docs');
      execSync('git commit -m "Deploy documentation"');
      execSync('git push origin gh-pages');
    } finally {
      execSync('git checkout -');
    }
  }
};

try {
  await main();
} catch (error) {
  // Ctrl+C at a prompt
  if (error instanceof Error && error.name === 'AbortError') {
    console.log('\nAborted.');
    process.exit(0);
  }

  throw error;
}
