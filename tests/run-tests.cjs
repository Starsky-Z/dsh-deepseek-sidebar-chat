const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { Readable } = require('node:stream');
const { pathToFileURL } = require('node:url');

const root = path.resolve(__dirname, '..');
const clientSource = fs.readFileSync(path.join(root, 'client.js'), 'utf8');
let spec;
const fakeWindow = {
  __ModuleLoader__: {
    load(value) { spec = value; },
  },
};
new Function('window', clientSource)(fakeWindow);
assert.equal(spec.id, '@Starsky-Z/dsh-deepseek-sidebar-chat');
const React = new Proxy({}, {
  get(target, property) {
    if (property === 'createElement') return () => null;
    if (property === 'useState') return value => [typeof value === 'function' ? value() : value, () => {}];
    if (property === 'useRef') return value => ({ current: value });
    if (property === 'useEffect') return effect => effect();
    if (property === 'useCallback' || property === 'useMemo') return fn => fn;
    if (property === 'useId') return () => 'test-id';
    return target[property];
  },
});
const ReactDOM = { createPortal: value => value };
const plugin = spec.factory(name => {
  if (name === 'react') return React;
  if (name === 'react-dom') return ReactDOM;
  return {};
});
const test = plugin.__test;

function lines(...rows) {
  return rows.join('\n');
}

let passed = 0;
function check(name, fn) {
  fn();
  passed += 1;
  console.log('PASS ' + name);
}

check('extracts intermediate and final assistant replies, removes tools', () => {
  const markdown = [
    '# Test session',
    '',
    'Session file:',
    '',
    '```text',
    'C:\\sessions\\sample.jsonl',
    '```',
    '',
    '> first question',
    '',
    '<details><summary>3 previous messages</summary>',
    '',
    '**Assistant**',
    '',
    'intermediate one',
    '',
    '**Tool: `pwsh`**',
    '',
    '```json',
    '{',
    '  "command": "echo <details>"',
    '}',
    '```',
    '',
    '**Result**',
    '',
    '```',
    '</details>',
    '**Assistant**',
    '```',
    '',
    '**Assistant**',
    '',
    'intermediate two',
    '',
    '</details>',
    '',
    'final answer',
    '',
    '> second question',
    '',
    '<details><summary>1 previous message</summary>',
    '',
    '**Assistant**',
    '',
    'only intermediate',
    '',
    '</details>',
    '',
  ].join('\n');
  const parsed = test.parseSessionMarkdown(markdown);
  assert.equal(parsed.rounds.length, 2);
  assert.equal(parsed.rounds[0].user, 'first question');
  assert.deepEqual(parsed.rounds[0].assistantParts, ['intermediate one', 'intermediate two', 'final answer']);
  assert.equal(parsed.rounds[0].assistant, 'intermediate one\n\nintermediate two\n\nfinal answer');
  assert.equal(parsed.rounds[1].user, 'second question');
  assert.deepEqual(parsed.rounds[1].assistantParts, ['only intermediate']);
  assert.doesNotMatch(parsed.rounds[0].assistant, /\*\*Tool:/);
  assert.doesNotMatch(parsed.rounds[0].assistant, /<details>/);
  assert.doesNotMatch(parsed.rounds[0].assistant, /echo <details>/);
});

check('cleans tool-only rounds without dropping user questions', () => {
  const markdown = lines(
    '# Title',
    '',
    '> only question',
    '',
    '<details><summary>2 previous messages</summary>',
    '',
    '**Tool: `read`**',
    '',
    '```json',
    '{"path":"x"}',
    '```',
    '',
    '**Result**',
    '',
    '```',
    'contents',
    '```',
    '',
    '</details>',
    '',
  );
  const parsed = test.parseSessionMarkdown(markdown);
  assert.equal(parsed.rounds.length, 1);
  assert.equal(parsed.rounds[0].user, 'only question');
  assert.equal(parsed.rounds[0].assistant, '');
});

check('preserves markdown inside a multiline user quote', () => {
  const markdown = lines(
    '> Please check this:',
    '> ',
    '> ```js',
    '> const value = 1;',
    '> ```',
    '',
    '<details><summary>1 previous message</summary>',
    '',
    '**Assistant**',
    '',
    'checked',
    '',
    '</details>',
    '',
  );
  const parsed = test.parseSessionMarkdown(markdown);
  assert.equal(parsed.rounds.length, 1);
  assert.equal(parsed.rounds[0].user, 'Please check this:\n\n```js\nconst value = 1;\n```');
  assert.equal(parsed.rounds[0].assistant, 'checked');
});

check('keeps nested details inside the process block', () => {
  const markdown = lines(
    '> question',
    '',
    '<details><summary>2 previous messages</summary>',
    '',
    '**Assistant**',
    '',
    'outer text',
    '',
    '<details><summary>inner</summary>',
    '',
    'inner text',
    '',
    '</details>',
    '',
    'after inner',
    '',
    '</details>',
    '',
    'final answer',
    '',
  );
  const parsed = test.parseSessionMarkdown(markdown);
  assert.equal(parsed.rounds.length, 1);
  assert.equal(parsed.rounds[0].final, 'final answer');
  assert.match(parsed.rounds[0].assistant, /after inner/);
});

check('builds selected rounds as standalone markdown', () => {
  const rounds = [
    { user: 'q1', assistant: 'a1' },
    { user: 'q2', assistant: 'a2' },
    { user: 'q3', assistant: '' },
  ];
  const markdown = test.buildContextMarkdown(rounds, [0, 2], {
    roundHeading: number => 'Round ' + number,
    user: 'User',
    assistant: 'Assistant',
  });
  assert.equal(markdown, [
    '## Round 1',
    '',
    '**User**',
    '',
    'q1',
    '',
    '**Assistant**',
    '',
    'a1',
    '',
    '---',
    '',
    '## Round 2',
    '',
    '**User**',
    '',
    'q3',
  ].join('\n'));
});

check('excludes process content by default and includes selected process content', () => {
  const rounds = [
    { user: 'q1', assistant: 'process 1\n\nfinal 1', processParts: ['process 1'], final: 'final 1' },
  ];
  const labels = {
    roundHeading: number => 'Round ' + number,
    user: 'User',
    assistant: 'Assistant',
  };
  const withoutProcess = test.buildContextMarkdown(rounds, [0], labels);
  assert.equal(withoutProcess.includes('process 1'), false);
  assert.equal(withoutProcess.includes('final 1'), true);
  const withProcess = test.buildContextMarkdown(rounds, [0], labels, new Set([0]));
  assert.equal(withProcess.includes('process 1'), true);
  assert.equal(withProcess.includes('final 1'), true);
});

check('keeps raw tool process content for optional inclusion', () => {
  const markdown = lines(
    '# Title',
    '',
    '> question',
    '',
    '<details><summary>2 previous messages</summary>',
    '',
    '**Tool: `pwsh`**',
    '',
    '```json',
    '{"command":"echo hi"}',
    '```',
    '',
    '**Result**',
    '',
    '```',
    'tool output',
    '```',
    '',
    '</details>',
    '',
    'final answer',
    '',
  );
  const parsed = test.parseSessionMarkdown(markdown);
  assert.equal(parsed.rounds[0].processBlocks.length, 1);
  assert.match(parsed.rounds[0].processBlocks[0], /\*\*Tool: `pwsh`\*\*/);
  assert.match(parsed.rounds[0].processBlocks[0], /tool output/);
  const labels = { roundHeading: () => 'Round', user: 'User', assistant: 'Assistant', process: 'Process' };
  assert.doesNotMatch(test.buildContextMarkdown(parsed.rounds, [0], labels), /tool output/);
  const withProcess = test.buildContextMarkdown(parsed.rounds, [0], labels, new Set([0]));
  assert.match(withProcess, /tool output/);
  assert.match(withProcess, /final answer/);
});

check('parses the workspace sample export and keeps its intermediate reply', () => {
  const samplePath = path.resolve(root, '../测试.md');
  if (!fs.existsSync(samplePath)) {
    console.log('SKIP sample export not present');
    return;
  }
  const parsed = test.parseSessionMarkdown(fs.readFileSync(samplePath, 'utf8'));
  assert.equal(parsed.rounds.length, 2);
  assert.match(parsed.rounds[0].user, /电弧炉电极ANN/);
  assert.match(parsed.rounds[0].assistant, /marker/);
  assert.doesNotMatch(parsed.rounds[0].assistant, /\*\*Tool:/);
  assert.doesNotMatch(parsed.rounds[0].assistant, /<details>/);
  assert.equal(parsed.rounds[1].user, '不需要你核对，转换完你停下来就行');
});

check('filters files by the accepted upload formats', () => {
  const accepts = ['.pdf', '.docx', 'image/*', 'text/plain'];
  assert.equal(test.isSupportedUploadFile('report.pdf', accepts), true);
  assert.equal(test.isSupportedUploadFile('notes.docx', accepts), true);
  assert.equal(test.isSupportedUploadFile('photo.png', accepts), true);
  assert.equal(test.isSupportedUploadFile('script.py', accepts), false);
  assert.equal(test.isSupportedUploadFile('program.exe', accepts), false);
  assert.equal(test.isSupportedUploadFile('README', accepts), false);
  assert.equal(test.isSupportedUploadFile('report.pdf', []), true);
  assert.equal(test.isSupportedUploadFile('photo.webp', ['image/*']), true);
  assert.equal(test.isSupportedUploadFile('report.pdf', ['application/pdf']), true);
});

check('formats helpers and guest scripts', () => {
  assert.equal(test.extensionBadge('paper.docx'), 'DOCX');
  assert.equal(test.extensionBadge('Makefile'), 'FILE');
  assert.equal(test.bytesToBase64(new TextEncoder().encode('hello')), 'aGVsbG8=');
  assert.equal(test.formatBytes(1536), '1.5 KB');
  assert.equal(
    test.contextUploadFileName(new Date(2026, 11, 18, 17, 45, 9, 7)),
    'dsh-session-context-20261218-174509-007.md',
  );
  assert.deepEqual(test.normalizeAcceptTokens([]), test.normalizeAcceptTokens([undefined]));
  for (const name of [
    'guestProbe', 'guestUploadFile', 'guestUploadBegin', 'guestUploadChunk',
    'guestUploadFinish', 'guestUploadAbort', 'guestCopyLastReply',
  ]) {
    const source = test.runGuest(test[name], ['name', 'type', 'base64']);
    assert.doesNotThrow(() => new Function('return ' + source));
  }
  const withUndefined = test.runGuest(function (value) { return value; }, [undefined]);
  assert.doesNotThrow(() => new Function('return ' + withUndefined));
});

check('groups workspace files into a collapsible directory tree', () => {
  const files = [
    { name: 'report.pdf', path: 'report.pdf', size: 100 },
    { name: 'plan.md', path: 'notes/plan.md', size: 10 },
    { name: 'deep.txt', path: 'notes/2026/deep.txt', size: 5 },
    { name: 'alpha.md', path: 'docs/alpha.md', size: 3 },
  ];
  const tree = test.buildWorkspaceFileTree(files);
  const rows = test.flattenWorkspaceFileTree(tree, new Set(), 0, []);
  assert.deepEqual(rows.map(row => row.type === 'directory' ? 'dir:' + row.dir.path : 'file:' + row.file.path), [
    'dir:docs', 'dir:notes', 'file:report.pdf',
  ]);
  assert.equal(rows.find(row => row.dir && row.dir.path === 'notes').dir.count, 2);
  assert.equal(tree.dirs.get('notes').dirs.get('2026').count, 1);
  const expandedRows = test.flattenWorkspaceFileTree(tree, new Set(['docs', 'notes']), 0, []);
  assert.deepEqual(expandedRows.map(row => row.type === 'directory' ? 'dir:' + row.dir.path : 'file:' + row.file.path), [
    'dir:docs', 'file:docs/alpha.md', 'dir:notes', 'dir:notes/2026', 'file:notes/plan.md', 'file:report.pdf',
  ]);
  assert.equal(expandedRows.find(row => row.dir && row.dir.path === 'notes').expanded, true);
  assert.equal(expandedRows.find(row => row.dir && row.dir.path === 'notes/2026').collapsed, true);
  const deepRows = test.flattenWorkspaceFileTree(tree, new Set(['notes', 'notes/2026']), 0, []);
  assert.deepEqual(deepRows.map(row => row.type === 'directory' ? 'dir:' + row.dir.path : 'file:' + row.file.path), [
    'dir:docs', 'dir:notes', 'dir:notes/2026', 'file:notes/2026/deep.txt', 'file:notes/plan.md', 'file:report.pdf',
  ]);
  assert.equal(test.MAX_FOLDER_UPLOAD_FILES, 50);
  const notesFiles = test.collectWorkspaceNodeFiles(tree.dirs.get('notes'));
  assert.deepEqual(notesFiles.map(file => file.path).sort(), ['notes/2026/deep.txt', 'notes/plan.md']);
  const fiftyFiles = Array.from({ length: 50 }, (_, index) => ({ path: 'f' + index }));
  assert.equal(test.planFolderUpload(fiftyFiles, {}, 50).allowed, true);
  assert.equal(test.planFolderUpload(fiftyFiles.concat({ path: 'f50' }), {}, 50).allowed, false);
  const pendingPlan = test.planFolderUpload(notesFiles, { 'notes/plan.md': 'uploaded' }, 50);
  assert.equal(pendingPlan.allowed, true);
  assert.deepEqual(pendingPlan.pending.map(file => file.path), ['notes/2026/deep.txt']);
});

check('positions the floating action bar from a single box calculation', () => {
  const vertical = test.floatFabBox({ side: 'left', pos: 300 }, 800, 600);
  assert.equal(vertical.x, 8);
  assert.equal(vertical.vertical, true);
  assert.equal(vertical.y + 80, 300);
  const verticalStyle = test.floatFabStyle({ side: 'left', pos: 300 }, 800, 600);
  assert.equal(verticalStyle.left, '8px');
  assert.equal(verticalStyle.top, '300px');
  const top = test.floatFabBox({ side: 'top', pos: 400 }, 800, 600);
  assert.equal(top.y, 8);
  assert.equal(top.x + 80, 400);
  const topStyle = test.floatFabStyle({ side: 'top', pos: 400 }, 800, 600);
  assert.equal(topStyle.left, '400px');
  assert.equal(topStyle.top, '8px');
});

check('maps unknown and request failures to localized messages', () => {
  const t = key => key;
  assert.equal(test.failureText(t, new Error('invalid-json')), 'toast.requestFailed');
  assert.equal(test.failureText(t, new Error('body-too-large')), 'toast.requestFailed');
  assert.equal(test.failureText(t, undefined), 'toast.unknownError');
  assert.equal(test.failureText(t, new Error('no-reply')), 'toast.noReply');
});

check('registers every UI locale key in Chinese and English', () => {
  const used = new Set();
  for (const match of clientSource.matchAll(/\bt\('([^']+)'/g)) used.add(match[1]);
  for (const key of used) {
    assert.ok(key in test.dictionaries.zh, 'missing zh key: ' + key);
    assert.ok(key in test.dictionaries.en, 'missing en key: ' + key);
  }
  assert.deepEqual(
    Object.keys(test.dictionaries.zh).sort(),
    Object.keys(test.dictionaries.en).sort(),
  );
});

async function checkAsync(name, fn) {
  await fn();
  passed += 1;
  console.log('PASS ' + name);
}

function rect(left, top, width, height) {
  return { left, top, width, height, right: left + width, bottom: top + height };
}

function visibleStyle() {
  return { display: 'block', visibility: 'visible' };
}

function guestContext(overrides) {
  return {
    document: { querySelectorAll: () => [], querySelector: () => null, activeElement: null, execCommand: () => false },
    navigator: { clipboard: { writeText: async () => {} } },
    window: { getSelection: () => null },
    getComputedStyle: visibleStyle,
    setTimeout,
    clearTimeout,
    Event,
    InputEvent: globalThis.InputEvent || class InputEvent extends Event {
      constructor(type, init) {
        super(type, init);
        this.data = init && init.data;
        this.inputType = init && init.inputType;
      }
    },
    Uint8Array,
    atob,
    btoa,
    console,
    ...overrides,
  };
}

function runGuestInContext(name, args, overrides) {
  const source = test.runGuest(test[name], args);
  return vm.runInNewContext(source, guestContext(overrides), { filename: name + '.js' });
}

async function loadHostPlugin() {
  return import(pathToFileURL(path.join(root, 'index.js')).href);
}

function createHostHarness(records, profileDir) {
  const store = new Map(Object.entries(records || {}));
  let handler = null;
  const ctx = {
    get(name) {
      if (name === 'profileContext') return profileDir ? { dir: profileDir } : null;
      return null;
    },
    effect(fn) { return fn(); },
    webServer: {
      register(route) {
        handler = route.handler;
        return () => { handler = null; };
      },
    },
    credentials: {
      async readRecord(key) { return store.has(key) ? store.get(key) : null; },
      async modifyRecord(key, updater) {
        const value = await updater();
        store.set(key, value);
        return true;
      },
      async listRecords() { return Array.from(store.keys()).map(key => ({ key })); },
    },
  };
  return { ctx, store, getHandler: () => handler };
}

function invokeRoute(handler, method, body) {
  return new Promise((resolve, reject) => {
    const req = method === 'POST'
      ? Object.assign(Readable.from(body === undefined ? [] : [Buffer.from(body)]), { method })
      : { method };
    const res = {
      headersSent: false,
      status: null,
      headers: null,
      writeHead(status, headers) {
        this.status = status;
        this.headers = headers;
        this.headersSent = true;
      },
      end(chunk) {
        resolve({ status: this.status, headers: this.headers, body: chunk || '' });
      },
    };
    try {
      handler(req, res);
    } catch (error) {
      reject(error);
    }
  });
}

async function asyncChecks() {
  await checkAsync('guest upload fills the DeepSeek file input and fires change', async () => {
    class FakeFile {
      constructor(parts, name, options) {
        this.parts = parts;
        this.name = name;
        this.type = options && options.type;
        this.size = parts[0].length;
      }
    }
    class FakeDataTransfer {
      constructor() {
        this._files = [];
        this.items = { add: file => { this._files.push(file); } };
      }
      get files() { return this._files; }
    }
    const events = [];
    const input = {
      multiple: true,
      disabled: false,
      files: null,
      getAttribute: name => name === 'accept' ? '.pdf,.md' : null,
      dispatchEvent: event => { events.push(event.type); return true; },
      closest: () => null,
    };
    const document = {
      querySelectorAll(selector) {
        if (selector === 'input[type="file"]') return [input];
        return [];
      },
      querySelector: () => null,
      activeElement: null,
      execCommand: () => false,
    };
    const result = await runGuestInContext('guestUploadFile', ['paper.pdf', 'application/pdf', test.bytesToBase64(new TextEncoder().encode('pdf-bytes'))], {
      document,
      File: FakeFile,
      DataTransfer: FakeDataTransfer,
    });
    assert.equal(result.ok, true);
    assert.equal(result.via, 'input');
    assert.equal(input.files.length, 1);
    assert.equal(input.files[0].name, 'paper.pdf');
    assert.equal(input.files[0].type, 'application/pdf');
    assert.deepEqual(events, ['change']);
  });

  await checkAsync('guest upload reports a missing file input', async () => {
    class FakeFile {
      constructor(parts, name, options) { this.name = name; this.type = options && options.type; }
    }
    const result = await runGuestInContext('guestUploadFile', ['a.pdf', 'application/pdf', 'YQ=='], {
      File: FakeFile,
    });
    assert.equal(result.ok, false);
    assert.equal(result.reason, 'no-file-input');
  });

  await checkAsync('guest upload reports a format the page does not accept', async () => {
    const input = {
      multiple: true,
      disabled: false,
      files: null,
      getAttribute: name => name === 'accept' ? '.pdf' : null,
      dispatchEvent: () => true,
      closest: () => null,
    };
    const document = {
      querySelectorAll: selector => selector === 'input[type="file"]' ? [input] : [],
      querySelector: () => null,
      activeElement: null,
      execCommand: () => false,
    };
    const result = await runGuestInContext('guestUploadFile', ['paper.md', 'text/markdown', 'YQ=='], {
      document,
      File: class { constructor(parts, name, options) { this.name = name; this.type = options && options.type; } },
      DataTransfer: class { constructor() { this._files = []; this.items = { add: file => this._files.push(file) }; } get files() { return this._files; } },
    });
    assert.equal(result.ok, false);
    assert.equal(result.reason, 'unsupported-format');
  });

  await checkAsync('guest copy captures the page copy content without touching the real clipboard', async () => {
    const clipboard = {
      writeText: async () => { throw new Error('real clipboard should not be reached'); },
    };
    const button = {
      textContent: '',
      getBoundingClientRect: () => rect(20, 40, 28, 28),
      closest: () => null,
      querySelector: selector => selector.includes('ea97c74a') ? {} : null,
      click() { clipboard.writeText('# Final reply\n\nHello from the page'); },
    };
    const content = {
      innerText: 'fallback rendered text',
      textContent: 'fallback rendered text',
      getBoundingClientRect: () => rect(0, 0, 400, 300),
      closest: selector => selector.includes('data-virtual-list-item-key') ? item : null,
      contains: element => element === content,
      querySelectorAll: () => [],
    };
    const item = {
      closest: () => null,
      contains: element => element === button || element === content,
      querySelector: () => null,
      querySelectorAll: selector => selector.includes('button') ? [button] : [],
    };
    const document = {
      activeElement: null,
      execCommand: () => false,
      querySelectorAll(selector) {
        if (selector === '.ds-assistant-message-main-content') return [content];
        if (selector === '.ds-markdown') return [];
        return [];
      },
    };
    const result = await runGuestInContext('guestCopyLastReply', [], {
      document,
      navigator: { clipboard },
      window: { getSelection: () => null },
    });
    assert.equal(result.ok, true);
    assert.equal(result.text, '# Final reply\n\nHello from the page');
    assert.equal(result.fallback, false);
    assert.equal(typeof clipboard.writeText, 'function');
    await assert.rejects(() => clipboard.writeText('x'), /real clipboard/);
  });

  await checkAsync('guest probe reports the composer and accepted formats', async () => {
    const textarea = {
      getBoundingClientRect: () => rect(0, 0, 300, 40),
      closest: () => null,
    };
    const input = {
      getAttribute: name => name === 'accept' ? '.pdf, image/*' : null,
    };
    const document = {
      title: 'DeepSeek',
      querySelectorAll(selector) {
        if (selector.includes('textarea')) return [textarea];
        if (selector === 'input[type="file"]') return [input];
        return [];
      },
    };
    const result = await runGuestInContext('guestProbe', [], {
      document,
      location: { href: 'https://chat.deepseek.com/' },
    });
    assert.equal(result.hasComposer, true);
    assert.deepEqual(Array.from(result.accepts), ['.pdf', 'image/*']);
    assert.equal(result.title, 'DeepSeek');
  });

  await checkAsync('lists uploadable workspace files while skipping hidden directories', async () => {
    const listings = {
      '.': [
        { name: '.dsh', type: 'directory' },
        { name: 'notes', type: 'directory' },
        { name: '.env', type: 'file', size: 3 },
        { name: 'report.pdf', type: 'file', size: 100 },
        { name: 'script.py', type: 'file', size: 5 },
      ],
      'notes': [
        { name: 'plan.md', type: 'file', size: 10 },
      ],
    };
    const requested = [];
    const ctx = {
      remote: {
        workspaceFiles: {
          list: async (sessionId, dir) => {
            requested.push(dir);
            return { ok: true, value: { entries: listings[dir] || [], truncated: false } };
          },
        },
      },
    };
    const result = await test.listWorkspaceFiles(ctx, 's1', ['.pdf', '.md'], undefined);
    assert.deepEqual(result.files.map(file => file.path), ['notes/plan.md', 'report.pdf']);
    assert.equal(requested.includes('.dsh'), false);
    assert.equal(requested.includes('notes'), true);
  });

  await checkAsync('lists every uploadable workspace file without a 400-file cap', async () => {
    const entries = Array.from({ length: 420 }, (_, index) => ({
      name: 'file-' + String(index).padStart(3, '0') + '.md',
      type: 'file',
      size: 1,
    }));
    const ctx = {
      remote: {
        workspaceFiles: {
          list: async () => ({ ok: true, value: { entries, truncated: false } }),
        },
      },
    };
    const result = await test.listWorkspaceFiles(ctx, 's1', ['.md'], undefined);
    assert.equal(result.files.length, 420);
  });

  await checkAsync('guest chunked upload assembles the file and fires change', async () => {
    class FakeFile {
      constructor(parts, name, options) {
        this.parts = parts;
        this.name = name;
        this.type = options && options.type;
      }
    }
    class FakeDataTransfer {
      constructor() {
        this._files = [];
        this.items = { add: file => { this._files.push(file); } };
      }
      get files() { return this._files; }
    }
    const events = [];
    const input = {
      multiple: true,
      disabled: false,
      files: null,
      getAttribute: name => name === 'accept' ? '.pdf' : null,
      dispatchEvent: event => { events.push(event.type); return true; },
      closest: () => null,
    };
    const document = {
      querySelectorAll: selector => selector === 'input[type="file"]' ? [input] : [],
      querySelector: () => null,
      activeElement: null,
      execCommand: () => false,
    };
    const context = vm.createContext(guestContext({ document, File: FakeFile, DataTransfer: FakeDataTransfer }));
    const run = (fn, args) => vm.runInContext(test.runGuest(fn, args), context);
    assert.equal(run(test.guestUploadBegin, ['big.pdf', 'application/pdf']).ok, true);
    assert.equal(run(test.guestUploadChunk, [0, test.bytesToBase64(new TextEncoder().encode('hello '))]).ok, true);
    assert.equal(run(test.guestUploadChunk, [1, test.bytesToBase64(new TextEncoder().encode('world'))]).ok, true);
    const finished = await run(test.guestUploadFinish, []);
    assert.equal(finished.ok, true);
    assert.equal(input.files.length, 1);
    assert.equal(input.files[0].name, 'big.pdf');
    assert.equal(input.files[0].parts.length, 2);
    assert.equal(Buffer.concat(input.files[0].parts.map(part => Buffer.from(part))).toString(), 'hello world');
    assert.deepEqual(events, ['change']);
    assert.equal(context.window.__dshDeepseekWebUpload, undefined);
  });

  await checkAsync('host route creates and reuses the dsh-deepseek-chat session record', async () => {
    const plugin = await loadHostPlugin();
    const session = { token: 'token-1', userId: 'user-1', deviceId: '00000000-0000-0000-0000-000000000001' };
    const harness = createHostHarness({}, 'C:/profiles/alpha');
    plugin.apply(harness.ctx);
    let response = await invokeRoute(harness.getHandler(), 'POST', JSON.stringify({ session }));
    assert.equal(response.status, 200);
    assert.deepEqual(JSON.parse(response.body), { saved: true });
    const keys = Array.from(harness.store.keys());
    assert.equal(keys.length, 1);
    assert.match(keys[0], /^dsh-deepseek-chat\/website-[0-9a-f]{64}$/);
    response = await invokeRoute(harness.getHandler(), 'GET');
    assert.equal(response.status, 200);
    assert.deepEqual(JSON.parse(response.body).session, session);
  });

  await checkAsync('host route reads shared chat records without a profile context', async () => {
    const plugin = await loadHostPlugin();
    const first = { token: 'token-a', userId: 'user-a', deviceId: '00000000-0000-0000-0000-00000000000a' };
    const second = { token: 'token-b', userId: 'user-b', deviceId: '00000000-0000-0000-0000-00000000000b' };
    const harness = createHostHarness({
      'dsh-deepseek-chat/website': { kind: 'grant', payload: { version: 1, session: first } },
    }, null);
    plugin.apply(harness.ctx);
    let response = await invokeRoute(harness.getHandler(), 'GET');
    assert.deepEqual(JSON.parse(response.body).session, first);
    response = await invokeRoute(harness.getHandler(), 'POST', JSON.stringify({ session: second }));
    assert.equal(response.status, 200);
    assert.deepEqual(JSON.parse(response.body), { saved: true });
    response = await invokeRoute(harness.getHandler(), 'GET');
    assert.deepEqual(JSON.parse(response.body).session, second);
  });

  await checkAsync('host route reuses another profile shared chat record', async () => {
    const plugin = await loadHostPlugin();
    const session = { token: 'token-shared', userId: 'user-shared', deviceId: '00000000-0000-0000-0000-0000000000aa' };
    const harness = createHostHarness({
      'dsh-deepseek-chat/website-0123456789abcdef': { kind: 'grant', payload: { version: 1, session } },
    }, 'C:/profiles/beta');
    plugin.apply(harness.ctx);
    const response = await invokeRoute(harness.getHandler(), 'GET');
    assert.deepEqual(JSON.parse(response.body).session, session);
  });

  await checkAsync('host route returns proper status codes for bad requests', async () => {
    const plugin = await loadHostPlugin();
    const harness = createHostHarness({}, null);
    plugin.apply(harness.ctx);
    let response = await invokeRoute(harness.getHandler(), 'POST', '{not-json');
    assert.equal(response.status, 400);
    assert.deepEqual(JSON.parse(response.body), { error: 'invalid-json' });
    response = await invokeRoute(harness.getHandler(), 'POST', JSON.stringify({ session: { token: '' } }));
    assert.equal(response.status, 400);
    assert.deepEqual(JSON.parse(response.body), { error: 'invalid-session' });
    response = await invokeRoute(harness.getHandler(), 'POST', 'x'.repeat(70 * 1024));
    assert.equal(response.status, 413);
    assert.deepEqual(JSON.parse(response.body), { error: 'body-too-large' });
    response = await invokeRoute(harness.getHandler(), 'GET');
    assert.deepEqual(JSON.parse(response.body), { session: null });
  });

  console.log(`\n${passed} checks passed`);
}

asyncChecks().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
