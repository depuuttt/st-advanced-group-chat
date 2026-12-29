import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), '..');
const linksPy = join(repoRoot, '_tools', 'links.py');
const artifacts = [
    'docs/pipeline/01_spec/output/spec.md',
    'docs/pipeline/02_build/output/plan.md',
    'docs/pipeline/04_verify/output/check.md',
];

function runLinks(contents) {
    const root = mkdtempSync(join(tmpdir(), 'links-pipeline-'));
    try {
        for (const [rel, content] of Object.entries(contents)) {
            const path = join(root, rel);
            mkdirSync(dirname(path), { recursive: true });
            writeFileSync(path, content);
        }
        const result = spawnSync('python', ['-I', linksPy, root], { encoding: 'utf8' });
        return { status: result.status, output: result.stdout + result.stderr };
    } finally {
        rmSync(root, { recursive: true, force: true });
    }
}

const spec = (feature) => `${feature ? `feature: ${feature}\n\n` : ''}# spec\n`;
const plan = (feature) => `${feature ? `feature: ${feature}\n\n` : ''}# plan\n`;
const check = (feature) => `pass\n${feature ? `feature: ${feature}\n` : ''}`;

test('links.py passes when spec, plan, and check carry the same feature tag', () => {
    const { status, output } = runLinks({
        [artifacts[0]]: spec('alpha'),
        [artifacts[1]]: plan('alpha'),
        [artifacts[2]]: check('alpha'),
    });
    assert.equal(status, 0, output);
});

test('links.py fails when a pipeline artifact carries a different feature tag', () => {
    const { status, output } = runLinks({
        [artifacts[0]]: spec('alpha'),
        [artifacts[1]]: plan('beta'),
        [artifacts[2]]: check('alpha'),
    });
    assert.equal(status, 1, output);
    assert.match(output, /disagree|mismatch/i);
});

test('links.py fails when a pipeline artifact has no feature tag', () => {
    const { status, output } = runLinks({
        [artifacts[0]]: spec(null),
        [artifacts[1]]: plan('alpha'),
        [artifacts[2]]: check('alpha'),
    });
    assert.equal(status, 1, output);
    assert.match(output, /missing feature tag/i);
});

const archiveSpec = 'docs/pipeline/history/alpha/spec.md';
const archiveCheck = 'docs/pipeline/history/alpha/check.md';

test('links.py passes for an archived pass whose tags match its folder', () => {
    const { status, output } = runLinks({
        [archiveSpec]: spec('alpha'),
        [archiveCheck]: check('alpha'),
    });
    assert.equal(status, 0, output);
});

test('links.py fails when an archived check does not start with pass', () => {
    const { status, output } = runLinks({
        [archiveSpec]: spec('alpha'),
        [archiveCheck]: `fail: broken\nfeature: alpha\n`,
    });
    assert.equal(status, 1, output);
    assert.match(output, /archived check must start with pass/i);
});

test('links.py fails when an archived tag does not match its folder', () => {
    const { status, output } = runLinks({
        [archiveSpec]: spec('beta'),
        [archiveCheck]: check('alpha'),
    });
    assert.equal(status, 1, output);
    assert.match(output, /does not match its history folder/i);
});

test('links.py fails when a feature is both in the output slots and archived', () => {
    const { status, output } = runLinks({
        [artifacts[0]]: spec('alpha'),
        [archiveSpec]: spec('alpha'),
        [archiveCheck]: check('alpha'),
    });
    assert.equal(status, 1, output);
    assert.match(output, /both.*archived|archived.*output/i);
});
