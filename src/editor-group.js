/**
 * Tracks the group whose member list the group editor is showing.
 *
 * SillyTavern's `context.groupId` is the group whose *chat* is open, which is
 * not always the group on screen in the editor, and is null while a new group
 * is being created. The editor announces its own selection with the
 * `groupSelected` event, so this module owns that listener and shares the
 * editor's group with every feature that needs it: the member model button
 * reads and writes overrides for the group being edited, and the member-list
 * toolbar re-syncs when the editor switches groups.
 */

const MODULE_NAME = 'st_advanced_group_chat';

/** @type {string|null} */
let editorGroupId = null;

/** @type {Set<() => void>} */
const changeListeners = new Set();

/**
 * Returns the live SillyTavern context, or `null` when it is unavailable.
 *
 * @returns {object|null} SillyTavern context.
 */
function getContextOrNull() {
    try {
        return globalThis.SillyTavern?.getContext?.() ?? null;
    } catch (error) {
        console.warn(`[${MODULE_NAME}] Could not read the SillyTavern context`, error);
        return null;
    }
}

/**
 * Records the group the editor just selected, then notifies change listeners.
 *
 * Subscribed to SillyTavern's `groupSelected` event, which carries
 * `{ detail: { id, group } }` with the editor's group id (null while creating
 * a new group). A listener that throws must not stop the others: they run on
 * SillyTavern's event dispatch, and the extension never takes the host down.
 *
 * @param {{ detail?: { id?: unknown } }} [event] Event payload.
 * @returns {void}
 */
export function handleGroupSelected(event) {
    const id = event?.detail?.id;
    editorGroupId = typeof id === 'string' && id ? id : null;

    for (const listener of [...changeListeners]) {
        try {
            listener();
        } catch (error) {
            console.warn(`[${MODULE_NAME}] An editor-group change listener failed`, error);
        }
    }
}

/**
 * Returns the group whose member list the editor is showing.
 *
 * Prefers the editor's last `groupSelected` id; falls back to the chat's
 * selected group when the editor has not selected one yet.
 *
 * @returns {string|null} Group ID, or null when neither is known.
 */
export function getEditorGroupId() {
    return editorGroupId ?? getContextOrNull()?.groupId ?? null;
}

/**
 * Subscribes to editor-group changes.
 *
 * @param {() => void} listener Runs after the editor group changes.
 * @returns {() => void} Unsubscribe function.
 */
export function onEditorGroupChange(listener) {
    if (typeof listener !== 'function') {
        return () => {};
    }

    changeListeners.add(listener);
    return () => {
        changeListeners.delete(listener);
    };
}

/**
 * Feature init: subscribes the shared `GROUP_SELECTED` listener.
 *
 * @returns {boolean} True when the listener was subscribed.
 */
export function initEditorGroup() {
    const context = getContextOrNull();
    const { eventSource, eventTypes } = context ?? {};
    const groupSelected = eventTypes?.GROUP_SELECTED ?? 'groupSelected';

    if (!eventSource?.on) {
        console.warn(`[${MODULE_NAME}] Editor-group tracking could not be initialised`);
        return false;
    }

    eventSource.on(groupSelected, handleGroupSelected);
    return true;
}

/**
 * Feature dispose: removes the `GROUP_SELECTED` listener and forgets the
 * tracked editor group. Change listeners are left alone — each consumer owns
 * its `onEditorGroupChange` unsubscribe, so clearing them here would silently
 * break a consumer that outlives this feature.
 *
 * @returns {void}
 */
export function disposeEditorGroup() {
    const context = getContextOrNull();
    const { eventSource, eventTypes } = context ?? {};
    const groupSelected = eventTypes?.GROUP_SELECTED ?? 'groupSelected';

    if (eventSource?.removeListener) {
        eventSource.removeListener(groupSelected, handleGroupSelected);
    }

    editorGroupId = null;
}

/**
 * Test-only: clears the tracked editor group and change listeners so
 * module-level state does not leak between tests in the same process.
 *
 * @returns {void}
 */
export function __resetEditorGroupIdForTests() {
    editorGroupId = null;
    changeListeners.clear();
}

/**
 * Test-only: how many change listeners are currently subscribed.
 *
 * @returns {number} Listener count.
 */
export function __getEditorGroupChangeListenerCountForTests() {
    return changeListeners.size;
}
