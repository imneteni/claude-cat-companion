#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');
const os = require('os');

const SETTINGS_PATH = path.join(
  process.env.CLAUDE_CONFIG_DIR ?? path.join(os.homedir(), '.claude'),
  'settings.json'
);

const HOOK_COMMAND = 'curl -s -X POST http://127.0.0.1:3355/event -H "Content-Type: application/json" -d \'{"tool":"$CLAUDE_TOOL_NAME","type":"$CLAUDE_HOOK_TYPE","timestamp":\'$(date +%s)\'}\' || true';
const CONV_HOOK_COMMAND = (type) => `curl -s -X POST http://127.0.0.1:3355/event -H "Content-Type: application/json" -d '{"tool":"","type":"${type}","timestamp":'$(date +%s)'}' || true`;

const PRE_HOOK = {
  matcher: '',
  hooks: [{ type: 'command', command: HOOK_COMMAND.replace('$CLAUDE_HOOK_TYPE', 'PreToolUse') }]
};

const POST_HOOK = {
  matcher: '',
  hooks: [{ type: 'command', command: HOOK_COMMAND.replace('$CLAUDE_HOOK_TYPE', 'PostToolUse') }]
};

const PROMPT_HOOK = {
  matcher: '',
  hooks: [{ type: 'command', command: CONV_HOOK_COMMAND('UserPromptSubmit') }]
};

const STOP_HOOK = {
  matcher: '',
  hooks: [{ type: 'command', command: CONV_HOOK_COMMAND('Stop') }]
};

function hasHook(hooks, hookType) {
  if (!Array.isArray(hooks)) return false;
  return hooks.some(h =>
    Array.isArray(h.hooks) &&
    h.hooks.some(cmd => typeof cmd.command === 'string' && cmd.command.includes(`3355`) && cmd.command.includes(hookType))
  );
}

let settings = {};
if (fs.existsSync(SETTINGS_PATH)) {
  try {
    settings = JSON.parse(fs.readFileSync(SETTINGS_PATH, 'utf-8'));
  } catch (e) {
    console.error('Error parsing settings.json:', e.message);
    process.exit(1);
  }
}

settings.hooks = settings.hooks ?? {};

let changed = false;

if (!hasHook(settings.hooks.PreToolUse, 'PreToolUse')) {
  settings.hooks.PreToolUse = [...(settings.hooks.PreToolUse ?? []), PRE_HOOK];
  changed = true;
  console.log('✓ Added PreToolUse hook');
} else {
  console.log('· PreToolUse hook already registered');
}

if (!hasHook(settings.hooks.PostToolUse, 'PostToolUse')) {
  settings.hooks.PostToolUse = [...(settings.hooks.PostToolUse ?? []), POST_HOOK];
  changed = true;
  console.log('✓ Added PostToolUse hook');
} else {
  console.log('· PostToolUse hook already registered');
}

if (!hasHook(settings.hooks.UserPromptSubmit, 'UserPromptSubmit')) {
  settings.hooks.UserPromptSubmit = [...(settings.hooks.UserPromptSubmit ?? []), PROMPT_HOOK];
  changed = true;
  console.log('✓ Added UserPromptSubmit hook');
} else {
  console.log('· UserPromptSubmit hook already registered');
}

if (!hasHook(settings.hooks.Stop, 'Stop')) {
  settings.hooks.Stop = [...(settings.hooks.Stop ?? []), STOP_HOOK];
  changed = true;
  console.log('✓ Added Stop hook');
} else {
  console.log('· Stop hook already registered');
}

if (changed) {
  fs.mkdirSync(path.dirname(SETTINGS_PATH), { recursive: true });
  fs.writeFileSync(SETTINGS_PATH, JSON.stringify(settings, null, 2));
  console.log(`\n✓ Saved to ${SETTINGS_PATH}`);
  console.log('  → Start Claude Cat app, then start Claude Code to see the cat react!');
} else {
  console.log('\n· No changes needed — hooks already registered.');
}
