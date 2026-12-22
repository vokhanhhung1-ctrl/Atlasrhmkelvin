import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const rulesPath = path.resolve(process.cwd(), 'firestore.rules');
const draftPath = path.resolve(process.cwd(), 'DRAFT_firestore.rules');
const activeRulesPath = fs.existsSync(rulesPath) ? rulesPath : draftPath;
const rulesContent = fs.readFileSync(activeRulesPath, 'utf8');

test('Dirty Dozen Static Guard: global default-deny catch-all exists', () => {
  assert.match(rulesContent, /match \/\{document=\*\*\}\s*\{\s*allow read, write: if false;\s*\}/);
});

test('Dirty Dozen Static Guard: enforces email_verified on writes', () => {
  assert.match(rulesContent, /request\.auth\.token\.email_verified == true/);
});

test('Dirty Dozen Static Guard: enforces strict PII isolation and no blanket list on users', () => {
  assert.match(rulesContent, /match \/users\/\{userId\}[\s\S]*?allow list:\s*if false;/);
});

test('Dirty Dozen Static Guard: enforces Master Gate parent lookup on lessonStates', () => {
  assert.match(rulesContent, /function hasActiveParentProfile\(userId\)/);
  assert.match(rulesContent, /exists\(\/databases\/\$\(database\)\/documents\/users\/\$\(userId\)\)/);
  assert.match(rulesContent, /get\(\/databases\/\$\(database\)\/documents\/users\/\$\(userId\)\)\.data\.uid == request\.auth\.uid/);
});

test('Dirty Dozen Static Guard: enforces strict keys and action-based affectedKeys on updates', () => {
  assert.match(rulesContent, /data\.keys\(\)\.hasOnly\(/);
  assert.match(rulesContent, /incoming\(\)\.diff\(existing\(\)\)\.affectedKeys\(\)\.hasOnly\(/);
});

test('Dirty Dozen Static Guard: enforces immutable createdAt/ownerId and server request.time', () => {
  assert.match(rulesContent, /incoming\(\)\.createdAt == request\.time/);
  assert.match(rulesContent, /incoming\(\)\.updatedAt == request\.time/);
  assert.match(rulesContent, /incoming\(\)\.createdAt == existing\(\)\.createdAt/);
  assert.match(rulesContent, /incoming\(\)\.ownerId == existing\(\)\.ownerId/);
});

test('Dirty Dozen Static Guard: enforces bounded list and lessonId regex', () => {
  assert.match(rulesContent, /lessonId\.matches\('\^lesson-\[1-5\]\$'\)/);
  assert.match(rulesContent, /labels\.size\(\) <= 120/);
  assert.match(rulesContent, /resource\.data\.ownerId == request\.auth\.uid/);
});
