#!/usr/bin/env node
/**
 * Claude Code PostToolUse hook: runs this repo's test suite after any edit
 * that can change its results (src/, test/, test-helpers/, or the root
 * files the suite covers). On failure it exits 2 so Claude sees a compact
 * summary in the same turn and fixes it immediately.
 *
 * Plain ES6+ module, zero dependencies — same rules as the extension.
 * Manual use: node .claude/hooks/run-tests.mjs
 */
import { spawn } from 'node:child_process';

/** Edited paths that can change test results (slash-normalized). */
const RELEVANT_PATH = /(?:^|\/)(?:src|test|test-helpers)\//;
const RELEVANT_FILES = new Set([
    'index.js',
    'manifest.json',
    'package.json',
    'readme.md',
]);
/** Spec-reporter summary keys to echo on success. */
const KEEP_SUMMARY_KEYS = new Set([
    'tests',
    'suites',
    'pass',
    'fail',
    'cancelled',
    'skipped',
    'todo',
    'duration_ms',
]);
const TEST_TIMEOUT_MS = 30_000;

const readStdin = () =>
    new Promise((resolve) => {
        let raw = '';
        process.stdin.setEncoding('utf8');
        process.stdin.on('data', (chunk) => (raw += chunk));
        process.stdin.on('end', () => resolve(raw));
        process.stdin.on('error', () => resolve(raw));
    });

const parseEvent = (raw) => {
    try {
        return JSON.parse(raw);
    } catch {
        return null;
    }
};

/** The edited file, if the hook event carries one; Windows-safe. */
const editedPath = (event) =>
    String(event?.tool_input?.file_path ?? event?.tool_input?.filePath ?? '').replaceAll('\\', '/');

/** Run after real edits; exit silently for anything else (docs, config, ...). */
const shouldRun = (event) => {
    if (!event) return true; // manual invocation — no stdin JSON
    const path = editedPath(event);
    if (!path) return true; // unknown target — fail safe, run the suite
    const base = path.split('/').pop() ?? '';
    return RELEVANT_PATH.test(path) || RELEVANT_FILES.has(base.toLowerCase());
};

/** `node --test`, same as `npm test`. Resolves {code, out}. */
const runSuite = () =>
    new Promise((resolve) => {
        const child = spawn(process.execPath, ['--test'], {
            stdio: ['ignore', 'pipe', 'pipe'],
        });
        let out = '';
        const collect = (chunk) => (out += chunk);
        child.stdout.on('data', collect);
        child.stderr.on('data', collect);
        const timer = setTimeout(() => child.kill(), TEST_TIMEOUT_MS);
        child.on('close', (code) => {
            clearTimeout(timer);
            resolve({ code: code ?? 1, out });
        });
        child.on('error', () => {
            clearTimeout(timer);
            resolve({ code: 1, out: 'node --test failed to start' });
        });
    });

/** The ℹ count lines ("tests 84", "fail 0", ...). */
const summary = (out) =>
    out
        .split(/\r?\n/)
        .filter((line) => line.startsWith('ℹ'))
        .filter((line) => KEEP_SUMMARY_KEYS.has(line.slice(1).trim().split(/\s+/)[0] ?? ''))
        .join('\n');

const tail = (out, lines = 12) => out.trimEnd().split(/\r?\n/).slice(-lines).join('\n');

const event = parseEvent(await readStdin());
if (!shouldRun(event)) process.exit(0);

const { code, out } = await runSuite();
if (code === 0) {
    console.log(summary(out) || 'tests passed');
    process.exit(0);
}
console.error(`[st_advanced_group_chat] tests failed (node --test exit ${code})\n\n${tail(out)}`);
process.exit(2);