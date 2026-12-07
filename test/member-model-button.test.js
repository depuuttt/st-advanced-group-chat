import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createFakeSillyTavern } from '../test-helpers/fake-sillytavern.js';
import { makeElement } from '../test-helpers/fake-dom.js';
import { getModelOverride } from '../src/model-overrides.js';
import { handleGroupSelected, __resetEditorGroupIdForTests } from '../src/editor-group.js';
import {
    getButtonState,
    resolveMemberAvatarId,
    openMemberModelInput,
    mutationsTouchMemberList,
    handleButtonKeydown,
    translateText,
    refreshMemberModelButtons,
    initMemberModelButtons,
    disposeMemberModelButtons,
} from '../src/member-model-button.js';

const GROUP = 'group-1';
const ALICE = { avatar: 'alice.png', name: 'Alice' };

/**
 * A stand-in for a `.group_member` row. SillyTavern fills `data-id` through
 * jQuery's data store rather than as a DOM attribute, so the resolver has to
 * cope with either source; these fakes expose only `getAttribute`, which is the
 * whole of what the resolver reads from a row.
 */
function makeRow({ id = null, chid = null } = {}) {
    return {
        getAttribute: (name) => {
            if (name === 'data-id') return id;
            if (name === 'data-chid') return chid;
            return null;
        },
    };
}

/** Installs a fake jQuery whose `.data()` reads from `store`. */
function installFakeJquery(store) {
    const previous = globalThis.jQuery;
    globalThis.jQuery = (element) => ({ data: (key) => store.get(element)?.[key] });
    return () => {
        if (previous === undefined) delete globalThis.jQuery;
        else globalThis.jQuery = previous;
    };
}

/** Installs a fake SillyTavern with the given saved overrides and popup answer. */
function installSillyTavern({ modelOverrides = {}, popupResult = null } = {}) {
    const fake = createFakeSillyTavern({ groupId: GROUP, characters: [ALICE] });
    const restore = fake.install();
    fake.context.extensionSettings.st_advanced_group_chat = { modelOverrides };
    fake.state.popupResult = popupResult;
    return { fake, restore };
}

/**
 * Installs a fake SillyTavern plus a fake document whose member list holds one
 * Alice row, so `refreshMemberModelButtons` can inject and drive its button.
 *
 * `chatGroupId` is the group whose chat is open; `editorGroupId` is the group
 * the editor shows (via the real `groupSelected` handler). Leaving the latter
 * unset exercises the chat-group fallback.
 */
function installMemberRowDocument({
    modelOverrides = {},
    popupResult = null,
    chatGroupId = GROUP,
    editorGroupId = null,
} = {}) {
    const fake = createFakeSillyTavern({ groupId: chatGroupId, characters: [ALICE] });
    const restoreFake = fake.install();
    fake.context.extensionSettings.st_advanced_group_chat = { modelOverrides };
    fake.state.popupResult = popupResult;

    const row = makeElement('div');
    row.classList.add('group_member');
    row.setAttribute('data-id', ALICE.avatar);
    const iconSlot = makeElement('div');
    iconSlot.classList.add('group_member_icon');
    row.appendChild(iconSlot);

    const created = [];
    const doc = {
        body: {},
        createElement: (tag) => {
            const el = makeElement(tag);
            created.push(el);
            return el;
        },
        querySelectorAll: (selector) => {
            if (selector === '.rm_group_members .group_member') return [row];
            if (selector === '.rm_group_members .right_menu_button') {
                return created.filter((el) => el.classList.contains('right_menu_button'));
            }
            const cls = selector.startsWith('.') ? selector.slice(1) : null;
            return cls ? created.filter((el) => el.classList.contains(cls)) : [];
        },
    };

    const previousDocument = globalThis.document;
    globalThis.document = doc;
    __resetEditorGroupIdForTests();
    if (editorGroupId) {
        handleGroupSelected({ detail: { id: editorGroupId } });
    }

    const restore = () => {
        disposeMemberModelButtons();
        if (previousDocument === undefined) delete globalThis.document;
        else globalThis.document = previousDocument;
        __resetEditorGroupIdForTests();
        restoreFake();
    };

    return { fake, row, iconSlot, doc, restore };
}

test('getButtonState marks a member with no override as unset', () => {
    const state = getButtonState('');

    assert.equal(state.hasOverride, false);
    assert.ok(state.title.length > 0);
});

test('getButtonState marks an active override and names the model', () => {
    const state = getButtonState('claude-opus-4-6');

    assert.equal(state.hasOverride, true);
    assert.ok(state.title.includes('claude-opus-4-6'));
});

test('resolveMemberAvatarId prefers the row data-id attribute', () => {
    const restoreJquery = installFakeJquery(new Map());
    try {
        const row = makeRow({ id: 'alice.png', chid: '0' });

        assert.equal(resolveMemberAvatarId(row), 'alice.png');
    } finally {
        restoreJquery();
    }
});

test('resolveMemberAvatarId prefers jQuery stored data over a data-id attribute', () => {
    const row = makeRow({ id: 'attribute.png' });
    const restoreJquery = installFakeJquery(new Map([[row, { id: 'store.png' }]]));
    try {
        assert.equal(resolveMemberAvatarId(row), 'store.png');
    } finally {
        restoreJquery();
    }
});

test('resolveMemberAvatarId falls back to jQuery stored data when the attribute is absent', () => {
    const row = makeRow();
    const restoreJquery = installFakeJquery(new Map([[row, { id: 'alice.png' }]]));
    try {
        assert.equal(resolveMemberAvatarId(row), 'alice.png');
    } finally {
        restoreJquery();
    }
});

test('resolveMemberAvatarId resolves the avatar through the row data-chid', () => {
    const { restore } = installSillyTavern();
    try {
        const row = makeRow({ chid: '0' });

        assert.equal(resolveMemberAvatarId(row), 'alice.png');
    } finally {
        restore();
    }
});

test('resolveMemberAvatarId returns null when the row identifies no member', () => {
    const { restore } = installSillyTavern();
    const restoreJquery = installFakeJquery(new Map());
    try {
        assert.equal(resolveMemberAvatarId(makeRow()), null);
        assert.equal(resolveMemberAvatarId(makeRow({ chid: '99' })), null);
    } finally {
        restoreJquery();
        restore();
    }
});

test('openMemberModelInput saves the typed model for that group and member', async () => {
    const { fake, restore } = installSillyTavern({ popupResult: 'claude-opus-4-6' });
    try {
        await openMemberModelInput(GROUP, 'bob.png');

        const settings = fake.context.extensionSettings.st_advanced_group_chat;
        assert.equal(getModelOverride(settings, GROUP, 'bob.png'), 'claude-opus-4-6');
        assert.equal(fake.state.saveCount, 1);
    } finally {
        restore();
    }
});

test('openMemberModelInput prefills the dialog with the saved model', async () => {
    const { fake, restore } = installSillyTavern({
        modelOverrides: { [GROUP]: { 'bob.png': 'saved-model' } },
        popupResult: 'saved-model',
    });
    try {
        await openMemberModelInput(GROUP, 'bob.png');

        assert.equal(fake.state.popupCalls.length, 1);
        assert.equal(fake.state.popupCalls[0].defaultValue, 'saved-model');
    } finally {
        restore();
    }
});

test('openMemberModelInput shows the display name without the avatar filename', async () => {
    const { fake, restore } = installSillyTavern({ popupResult: '' });
    try {
        await openMemberModelInput(GROUP, ALICE.avatar);

        assert.match(fake.state.popupCalls[0].text, /Model for Alice\. Leave empty/);
        assert.doesNotMatch(fake.state.popupCalls[0].text, /alice\.png/);
    } finally {
        restore();
    }
});

test('openMemberModelInput clears the override when the field is submitted empty', async () => {
    const { fake, restore } = installSillyTavern({
        modelOverrides: { [GROUP]: { 'bob.png': 'saved-model' } },
        popupResult: '',
    });
    try {
        await openMemberModelInput(GROUP, 'bob.png');

        const settings = fake.context.extensionSettings.st_advanced_group_chat;
        assert.equal(getModelOverride(settings, GROUP, 'bob.png'), '');
    } finally {
        restore();
    }
});

test('openMemberModelInput leaves the override untouched when the dialog is cancelled', async () => {
    const { fake, restore } = installSillyTavern({
        modelOverrides: { [GROUP]: { 'bob.png': 'saved-model' } },
        popupResult: null,
    });
    try {
        await openMemberModelInput(GROUP, 'bob.png');

        const settings = fake.context.extensionSettings.st_advanced_group_chat;
        assert.equal(getModelOverride(settings, GROUP, 'bob.png'), 'saved-model');
        assert.equal(fake.state.saveCount, 0);
    } finally {
        restore();
    }
});

/**
 * SillyTavern streams chat tokens into the DOM many times a second, so the
 * observer must only react to mutations that actually touch the group member
 * list rather than to every DOM change on the page.
 */
function makeNode({ matches = () => false, closest = () => null, querySelector = () => null } = {}) {
    return { nodeType: 1, matches, closest, querySelector };
}

test('mutationsTouchMemberList ignores mutations elsewhere on the page', () => {
    const chatMessage = makeNode();
    const mutations = [{ target: chatMessage, addedNodes: [] }];

    assert.equal(mutationsTouchMemberList(mutations), false);
});

test('mutationsTouchMemberList accepts mutations inside the member list', () => {
    const memberRow = makeNode({ closest: (selector) => (selector === '.rm_group_members' ? {} : null) });

    assert.equal(mutationsTouchMemberList([{ target: memberRow, addedNodes: [] }]), true);
});

test('mutationsTouchMemberList accepts a re-rendered member list container', () => {
    const memberList = makeNode({ matches: (selector) => selector === '.rm_group_members' });

    assert.equal(mutationsTouchMemberList([{ target: {}, addedNodes: [memberList] }]), true);
});

test('mutationsTouchMemberList accepts a popout copy of the member list', () => {
    const popoutBlock = makeNode({
        querySelector: (selector) => (selector === '.rm_group_members' ? {} : null),
    });

    assert.equal(mutationsTouchMemberList([{ target: {}, addedNodes: [popoutBlock] }]), true);
});

test('mutationsTouchMemberList ignores an added chat message', () => {
    const chatMessage = makeNode();

    assert.equal(mutationsTouchMemberList([{ target: {}, addedNodes: [chatMessage] }]), false);
});

function makeKeyEvent(key) {
    const event = { key, prevented: false, stopped: false };
    event.preventDefault = () => { event.prevented = true; };
    event.stopPropagation = () => { event.stopped = true; };
    return event;
}

test('handleButtonKeydown activates on Enter and Space', () => {
    for (const key of ['Enter', ' ']) {
        const event = makeKeyEvent(key);
        assert.equal(handleButtonKeydown(event), true);
        assert.equal(event.prevented, true, `${key} should prevent the default scroll`);
    }
});

test('handleButtonKeydown ignores every other key', () => {
    for (const key of ['a', 'Tab', 'Escape', 'ArrowDown']) {
        const event = makeKeyEvent(key);
        assert.equal(handleButtonKeydown(event), false);
        assert.equal(event.prevented, false);
    }
});

test('translateText falls back to the English source string with no locale loaded', () => {
    const restore = createFakeSillyTavern().install();
    try {
        assert.equal(translateText`Set a model for this member`, 'Set a model for this member');
        assert.equal(translateText`Model: ${'gpt-5'}`, 'Model: gpt-5');
    } finally {
        restore();
    }
});

test('translateText uses the SillyTavern translation function when one is available', () => {
    const fake = createFakeSillyTavern();
    fake.context.t = (strings, ...values) =>
        strings.reduce((acc, s, i) => acc + s + (values[i] !== undefined ? `<${values[i]}>` : ''), '');
    const restore = fake.install();
    try {
        assert.equal(translateText`Model: ${'gpt-5'}`, 'Model: <gpt-5>');
    } finally {
        restore();
    }
});

test('getButtonState titles are produced through the translation helper', () => {
    const restore = createFakeSillyTavern().install();
    try {
        assert.equal(getButtonState('gpt-5').title, 'Model: gpt-5');
        assert.equal(getButtonState('').title, 'Set a model for this member');
    } finally {
        restore();
    }
});

test('the model button reflects the editor group override, not the open chat group', () => {
    const { iconSlot, restore } = installMemberRowDocument({
        modelOverrides: {
            [GROUP]: { [ALICE.avatar]: 'chat-model' },
            'group-2': { [ALICE.avatar]: 'editor-model' },
        },
        editorGroupId: 'group-2',
    });
    try {
        refreshMemberModelButtons();

        const button = iconSlot.querySelector('.st-agc-model-button');
        assert.ok(button, 'the model button was injected');
        assert.ok(button.classList.contains('has_override'), 'the editor group override marked off');
        assert.equal(button.title, 'Model: editor-model');
    } finally {
        restore();
    }
});

test('clicking the model button saves under the group the editor shows', async () => {
    const { fake, iconSlot, restore } = installMemberRowDocument({
        popupResult: 'editor-model',
        editorGroupId: 'group-2',
    });
    try {
        refreshMemberModelButtons();
        iconSlot.querySelector('.st-agc-model-button').click();

        // The popup is async; give its continuation a turn.
        await new Promise((resolve) => setTimeout(resolve, 0));

        const settings = fake.context.extensionSettings.st_advanced_group_chat;
        assert.equal(getModelOverride(settings, 'group-2', ALICE.avatar), 'editor-model');
        assert.equal(getModelOverride(settings, GROUP, ALICE.avatar), '', 'the open chat group was left alone');
    } finally {
        restore();
    }
});

test('a click with no group available stays silent', async () => {
    const { fake, iconSlot, restore } = installMemberRowDocument({ chatGroupId: null, popupResult: 'never-used' });
    try {
        refreshMemberModelButtons();
        iconSlot.querySelector('.st-agc-model-button').click();

        await new Promise((resolve) => setTimeout(resolve, 0));

        assert.equal(fake.state.popupCalls.length, 0, 'no dialog opened without a group');
        assert.equal(fake.state.saveCount, 0, 'nothing was saved');
    } finally {
        restore();
    }
});

test('a dead cloned model button is replaced with a live one', () => {
    const { iconSlot, restore } = installMemberRowDocument();
    // The popout copies the drawer markup: the clone carries the classes but
    // no listeners, so the refresh must not keep it.
    const clone = makeElement('div');
    clone.className = 'right_menu_button st-agc-model-button fa-solid fa-lg fa-robot';
    iconSlot.appendChild(clone);
    try {
        refreshMemberModelButtons();

        const buttons = iconSlot.querySelectorAll('.st-agc-model-button');
        assert.equal(buttons.length, 1, 'exactly one button remains');
        assert.notEqual(buttons[0], clone, 'the dead clone was replaced');
        assert.ok(clone._removed, 'the dead clone was removed');
    } finally {
        restore();
    }
});

test('a second refresh pass over unchanged buttons performs zero DOM writes', () => {
    const { iconSlot, doc, restore } = installMemberRowDocument({
        modelOverrides: { [GROUP]: { [ALICE.avatar]: 'model-1' } },
    });
    try {
        refreshMemberModelButtons();
        const button = iconSlot.querySelector('.st-agc-model-button');

        let writes = 0;
        const originalCreateElement = doc.createElement;
        doc.createElement = (tag) => {
            writes += 1;
            return originalCreateElement(tag);
        };
        const originalPrepend = iconSlot.prepend;
        iconSlot.prepend = (child) => {
            writes += 1;
            return originalPrepend(child);
        };
        const originalAdd = button.classList.add;
        const originalRemove = button.classList.remove;
        const originalToggle = button.classList.toggle;
        button.classList.add = (...names) => {
            if (names.some((name) => !button.classList.contains(name))) writes += 1;
            return originalAdd(...names);
        };
        button.classList.remove = (...names) => {
            if (names.some((name) => button.classList.contains(name))) writes += 1;
            return originalRemove(...names);
        };
        button.classList.toggle = (cls, force) => {
            const next = force === undefined ? !button.classList.contains(cls) : Boolean(force);
            if (button.classList.contains(cls) !== next) writes += 1;
            return originalToggle(cls, force);
        };
        const wrapText = (el, prop) => {
            let value = el[prop];
            Object.defineProperty(el, prop, {
                configurable: true,
                get: () => value,
                set: (next) => {
                    if (String(next) !== String(value)) writes += 1;
                    value = String(next);
                },
            });
        };
        wrapText(button, 'title');
        wrapText(button, 'textContent');

        refreshMemberModelButtons();

        assert.equal(writes, 0, 'a second pass on unchanged DOM wrote nothing');
    } finally {
        restore();
    }
});

test('disposeMemberModelButtons cancels a refresh that is still queued', () => {
    const cancelled = [];
    let observerCallback = null;
    const previous = {
        document: globalThis.document,
        MutationObserver: globalThis.MutationObserver,
        requestAnimationFrame: globalThis.requestAnimationFrame,
        cancelAnimationFrame: globalThis.cancelAnimationFrame,
        SillyTavern: globalThis.SillyTavern,
    };

    globalThis.document = { body: {}, querySelectorAll: () => [] };
    globalThis.MutationObserver = class {
        constructor(callback) { observerCallback = callback; }
        observe() {}
        disconnect() {}
    };
    globalThis.requestAnimationFrame = () => 77;
    globalThis.cancelAnimationFrame = (handle) => cancelled.push(handle);
    delete globalThis.SillyTavern;

    try {
        initMemberModelButtons();
        const memberList = { nodeType: 1, matches: () => true };
        observerCallback([{ target: memberList, addedNodes: [] }]);

        disposeMemberModelButtons();

        assert.deepEqual(cancelled, [77]);
    } finally {
        globalThis.document = previous.document;
        globalThis.MutationObserver = previous.MutationObserver;
        globalThis.requestAnimationFrame = previous.requestAnimationFrame;
        globalThis.cancelAnimationFrame = previous.cancelAnimationFrame;
        if (previous.SillyTavern === undefined) delete globalThis.SillyTavern;
        else globalThis.SillyTavern = previous.SillyTavern;
    }
});
