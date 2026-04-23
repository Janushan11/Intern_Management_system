const fs = require('fs');
const path = require('path');

const rootDir = path.resolve(__dirname, '..');
const envFilePath = path.join(rootDir, '.env.playwright');
const authDir = path.join(rootDir, '.auth');

function loadEnvFile() {
    if (!fs.existsSync(envFilePath)) {
        return;
    }

    const content = fs.readFileSync(envFilePath, 'utf8');
    for (const rawLine of content.split(/\r?\n/)) {
        const line = rawLine.trim();
        if (!line || line.startsWith('#')) {
            continue;
        }

        const separatorIndex = line.indexOf('=');
        if (separatorIndex === -1) {
            continue;
        }

        const key = line.slice(0, separatorIndex).trim();
        let value = line.slice(separatorIndex + 1).trim();

        if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
            value = value.slice(1, -1);
        }

        if (!(key in process.env)) {
            process.env[key] = value;
        }
    }
}

loadEnvFile();

function ensureAuthDir() {
    if (!fs.existsSync(authDir)) {
        fs.mkdirSync(authDir, { recursive: true });
    }
}

function getEnv(name, fallback = '') {
    return process.env[name] || fallback;
}

function getBaseUrl() {
    return getEnv('PW_BASE_URL', 'http://127.0.0.1:3000');
}

function getRoleCredentials(role) {
    const normalizedRole = String(role || '').trim().toUpperCase();

    return {
        email: getEnv(`PW_${normalizedRole}_EMAIL`, `${String(role).toLowerCase()}@gmail.com`),
        password: getEnv(`PW_${normalizedRole}_PASSWORD`, '123456'),
    };
}

function getStorageStatePath(role) {
    ensureAuthDir();
    return path.join(authDir, `${role}.json`);
}

module.exports = {
    rootDir,
    authDir,
    getEnv,
    getBaseUrl,
    getRoleCredentials,
    getStorageStatePath,
};
