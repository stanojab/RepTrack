// PostToolUse hook: runs "eslint --fix" on a .js or .vue file the agent has just edited.
// Lint errors that cannot be fixed automatically are sent back to the agent (exit code 2).
import { spawnSync } from 'node:child_process';
import path from 'node:path';

let input = '';
for await (const chunk of process.stdin) input += chunk;

const filePath = JSON.parse(input || '{}').tool_input?.file_path;
if (!filePath || !/\.(js|vue)$/.test(filePath)) process.exit(0);

const projectDir = process.env.CLAUDE_PROJECT_DIR || process.cwd();
const relative = path.relative(projectDir, path.resolve(filePath)).split(path.sep);
const packageDir = relative[0];
if (!['backend', 'frontend'].includes(packageDir)) process.exit(0);

const result = spawnSync('npx', ['eslint', '--fix', relative.slice(1).join('/')], {
  cwd: path.join(projectDir, packageDir),
  encoding: 'utf8',
  shell: true,
});

if (result.status !== 0) {
  process.stderr.write(`ESLint found problems in ${filePath}:\n${result.stdout}${result.stderr}`);
  process.exit(2);
}
