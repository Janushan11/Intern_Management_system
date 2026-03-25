const { spawn } = require('child_process');
const path = require('path');

const rootDir = process.cwd();
const isWindows = process.platform === 'win32';

const processes = [
    {
        name: 'server',
        color: '\x1b[33m',
        cwd: path.join(rootDir, 'server'),
        command: isWindows ? 'npm run start' : 'npm run start',
    },
    {
        name: 'client',
        color: '\x1b[36m',
        cwd: path.join(rootDir, 'client'),
        command: isWindows ? 'npm run dev' : 'npm run dev',
    },
];

const reset = '\x1b[0m';
let shuttingDown = false;
const children = [];

const shutdownAll = (exitCode = 0) => {
    if (shuttingDown) return;
    shuttingDown = true;

    for (const child of children) {
        if (!child.killed) {
            child.kill();
        }
    }

    setTimeout(() => process.exit(exitCode), 300);
};

for (const proc of processes) {
    const prefixedCommand = isWindows
        ? `Set-Location '${proc.cwd.replace(/'/g, "''")}'; ${proc.command} 2>&1 | ForEach-Object { "${proc.color}[${proc.name}]${reset} $_" }`
        : `cd '${proc.cwd.replace(/'/g, "'\\''")}' && ${proc.command}`;

    const child = spawn(
        isWindows ? 'powershell.exe' : 'sh',
        isWindows ? ['-NoLogo', '-NoProfile', '-Command', prefixedCommand] : ['-lc', prefixedCommand],
        {
        cwd: proc.cwd,
        stdio: 'inherit',
        shell: false,
        },
    );

    child.on('error', (error) => {
        process.stderr.write(`${proc.color}[${proc.name}]${reset} Failed to start: ${error.message}\n`);
        shutdownAll(1);
    });

    child.on('exit', (code) => {
        if (shuttingDown) return;

        const normalizedCode = code ?? 0;
        if (normalizedCode !== 0) {
            process.stderr.write(`${proc.color}[${proc.name}]${reset} Exited with code ${normalizedCode}\n`);
            shutdownAll(normalizedCode);
            return;
        }

        process.stdout.write(`${proc.color}[${proc.name}]${reset} Exited cleanly\n`);
        shutdownAll(0);
    });

    children.push(child);
}

process.on('SIGINT', () => shutdownAll(0));
process.on('SIGTERM', () => shutdownAll(0));
