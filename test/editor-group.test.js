import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createFakeSillyTavern } from '../test-helpers/fake-sillytavern.js';
import {
    getEditorGroupId,
    handleGroupSelected,
    onEditorGroupChange,
    initEditorGroup,
    disposeEditorGroup,
    __resetEditorGroupIdForTests,
    __getEditorGroupChangeListenerCountForTests,
} from '../src/editor-group.js';

const CHAT_GROUP = 'group-1';

test('getEditorGroupId falls back to the chat group before the editor selects one', () => {
    __resetEditorGroupIdForTests();
    const restore = createFakeSillyTavern({ groupId: CHAT_GROUP }).install();
    try {
        assert.equal(getEditorGroupId(), CHAT_GROUP);
    } finally {
        __resetEditorGroupIdForTests();
        restore();
    }
});

test('getEditorGroupId prefers the editor selection even when the chat group changes', () => {
    __resetEditorGroupIdForTests();
    const fake = createFakeSillyTavern({ groupId: CHAT_GROUP });
    const restore = fake.install();
    try {
        handleGroupSelected({ detail: { id: 'group-2' } });
        assert.equal(getEditorGroupId(), 'group-2');

        // The chat's selected group moving must not override the editor's group.
        fake.context.groupId = 'group-9';
        assert.equal(getEditorGroupId(), 'group-2');
    } finally {
        __resetEditorGroupIdForTests();
        restore();
    }
});

test('handleGroupSelected with a null id falls back to the chat group', () => {
    __resetEditorGroupIdForTests();
    const fake = createFakeSillyTavern({ groupId: CHAT_GROUP });
    const restore = fake.install();
    try {
        handleGroupSelected({ detail: { id: 'group-2' } });
        handleGroupSelected({ detail: { id: null } });

        assert.equal(getEditorGroupId(), CHAT_GROUP);
    } finally {
        __resetEditorGroupIdForTests();
        restore();
    }
});

test('handleGroupSelected ignores a non-string id', () => {
    __resetEditorGroupIdForTests();
    const restore = createFakeSillyTavern({ groupId: CHAT_GROUP }).install();
    try {
        handleGroupSelected({ detail: { id: 42 } });

        assert.equal(getEditorGroupId(), CHAT_GROUP);
    } finally {
        __resetEditorGroupIdForTests();
        restore();
    }
});

test('getEditorGroupId returns null when neither source is available', () => {
    __resetEditorGroupIdForTests();
    const previous = globalThis.SillyTavern;
    delete globalThis.SillyTavern;
    try {
        assert.equal(getEditorGroupId(), null);
    } finally {
        if (previous !== undefined) globalThis.SillyTavern = previous;
        __resetEditorGroupIdForTests();
    }
});

test('onEditorGroupChange notifies subscribers and returns an unsubscribe', () => {
    __resetEditorGroupIdForTests();
    const seen = [];
    const unsubscribe = onEditorGroupChange(() => seen.push(getEditorGroupId()));
    try {
        handleGroupSelected({ detail: { id: 'group-2' } });
        assert.deepEqual(seen, ['group-2']);

        unsubscribe();
        handleGroupSelected({ detail: { id: 'group-3' } });
        assert.deepEqual(seen, ['group-2'], 'an unsubscribed listener is not called again');
    } finally {
        __resetEditorGroupIdForTests();
    }
});

test('a throwing listener does not stop the others', () => {
    __resetEditorGroupIdForTests();
    const originalWarn = console.warn;
    console.warn = () => {};
    let notified = 0;
    const offBad = onEditorGroupChange(() => { throw new Error('boom'); });
    const offGood = onEditorGroupChange(() => { notified += 1; });
    try {
        assert.doesNotThrow(() => handleGroupSelected({ detail: { id: 'group-2' } }));
        assert.equal(notified, 1, 'the healthy listener still ran');
    } finally {
        offBad();
        offGood();
        console.warn = originalWarn;
        __resetEditorGroupIdForTests();
    }
});

test('onEditorGroupChange ignores a non-function listener', () => {
    const unsubscribe = onEditorGroupChange(null);

    assert.equal(typeof unsubscribe, 'function');
    assert.doesNotThrow(() => unsubscribe());
});

test('initEditorGroup subscribes one GROUP_SELECTED listener and dispose removes it', () => {
    __resetEditorGroupIdForTests();
    const fake = createFakeSillyTavern({ groupId: CHAT_GROUP });
    const restore = fake.install();
    try {
        assert.equal(initEditorGroup(), true);
        assert.equal(fake.state.listeners.get('groupSelected')?.length, 1);

        fake.emit('groupSelected', { detail: { id: 'group-2' } });
        assert.equal(getEditorGroupId(), 'group-2');
    } finally {
        disposeEditorGroup();
        assert.equal(fake.state.listeners.get('groupSelected')?.length ?? 0, 0, 'the listener was removed');
        restore();
    }
});

test('disposeEditorGroup forgets the tracked group but leaves consumer listeners to their owners', () => {
    __resetEditorGroupIdForTests();
    const fake = createFakeSillyTavern({ groupId: CHAT_GROUP });
    const restore = fake.install();
    const seen = [];
    const off = onEditorGroupChange(() => seen.push(getEditorGroupId()));
    try {
        handleGroupSelected({ detail: { id: 'group-2' } });

        disposeEditorGroup();

        assert.equal(getEditorGroupId(), CHAT_GROUP, 'the editor selection was forgotten');

        handleGroupSelected({ detail: { id: 'group-3' } });
        assert.deepEqual(seen, ['group-2', 'group-3'], 'the consumer-owned listener survived disposal');
    } finally {
        off();
        __resetEditorGroupIdForTests();
        restore();
    }
});

test('initEditorGroup warns instead of throwing without an event source', () => {
    const previous = globalThis.SillyTavern;
    globalThis.SillyTavern = { getContext: () => ({}) };
    const originalWarn = console.warn;
    const warnings = [];
    console.warn = (...args) => warnings.push(args);
    try {
        assert.equal(initEditorGroup(), false);
        assert.ok(
            warnings.some((args) => String(args[0]).includes('[st_advanced_group_chat]')),
            'a missing event source degrades to a prefixed warning',
        );
    } finally {
        console.warn = originalWarn;
        if (previous === undefined) delete globalThis.SillyTavern;
        else globalThis.SillyTavern = previous;
    }
});
