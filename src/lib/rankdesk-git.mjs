import { execFile } from 'node:child_process';
import { mkdtemp, rm, rmdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const managedPath = 'src/data/rankdesk-content.json';
const gitError = (status, message) => Object.assign(new Error(message), { status });

function git(args, { input, index } = {}) {
  return new Promise((resolve, reject) => {
    const env = { ...process.env, GIT_TERMINAL_PROMPT: '0', GCM_INTERACTIVE: 'never' };
    for (const name of ['GIT_INDEX_FILE', 'GIT_DIR', 'GIT_WORK_TREE']) delete env[name];
    if (index) env.GIT_INDEX_FILE = index;
    const child = execFile('git', args, { env, timeout: 20000, maxBuffer: 2_000_000, windowsHide: true }, (error, stdout, stderr) => {
      if (error) reject(Object.assign(error, { stdout, stderr }));
      else resolve(stdout.trimEnd());
    });
    child.stdin.on('error', error => { if (error.code !== 'EPIPE') reject(error); });
    child.stdin.end(input);
  });
}

export function gitPublisher(branch) {
  if (!/^[A-Za-z0-9][A-Za-z0-9._/-]{0,100}$/.test(branch) || branch.includes('..') || branch.endsWith('/') || branch.endsWith('.lock')) {
    throw gitError(503, 'Set RANKDESK_GIT_BRANCH to the branch that Vercel deploys.');
  }
  const destination = 'refs/heads/' + branch;
  const snapshot = 'refs/rankdesk/source/' + branch;
  return {
    async read() {
      try {
        await git(['fetch', '--no-tags', '--no-write-fetch-head', 'origin', '+' + destination + ':' + snapshot]);
        const base = await git(['rev-parse', '--verify', snapshot + '^{commit}']);
        const content = JSON.parse(await git(['show', base + ':' + managedPath]));
        return { base, content };
      } catch {
        throw gitError(502, 'Could not read the live content branch from origin. Check Git access and the publishing branch.');
      }
    },
    async write(base, contents, message) {
      const directory = await mkdtemp(join(tmpdir(), 'adsquirrel-rankdesk-'));
      const index = join(directory, 'index');
      try {
        await git(['read-tree', base], { index });
        const blob = await git(['hash-object', '-w', '--stdin'], { input: contents });
        await git(['update-index', '--add', '--cacheinfo', '100644,' + blob + ',' + managedPath], { index });
        const tree = await git(['write-tree'], { index });
        const commit = await git(['commit-tree', tree, '-p', base, '-m', message]);
        try {
          await git(['push', '--porcelain', 'origin', commit + ':' + destination]);
        } catch (error) {
          const output = String(error.stdout || '') + String(error.stderr || '');
          if (/non-fast-forward|fetch first|stale info|needs force/i.test(output)) {
            throw gitError(409, 'The publishing branch changed. Retry the same RankDesk action.');
          }
          throw gitError(502, 'Git could not push the change to origin. Check the terminal Git account and branch permissions.');
        }
      } catch (error) {
        if (error.status) throw error;
        throw gitError(502, 'Git could not create the content commit. Check the local Git installation and commit identity.');
      } finally {
        await rm(index, { force: true });
        await rm(index + '.lock', { force: true });
        await rmdir(directory);
      }
    },
  };
}
