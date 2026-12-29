import type { Msg } from './types';
let recording = false;
let startedAt: number | null = null;

async function ensureOffscreen(): Promise<void> {
  const ctx = await chrome.runtime.getContexts({ contextTypes: ['OFFSCREEN_DOCUMENT' as chrome.runtime.ContextType] });
  if (!ctx.length) {
    await chrome.offscreen.createDocument({
      url: 'offscreen.html',
      reasons: ['USER_MEDIA', 'BLOBS'] as chrome.offscreen.Reason[],
      justification: 'MediaRecorder ilə Meet qeydi'
    });
  }
}
function updateBadge(): void {
  chrome.action.setBadgeBackgroundColor({ color: '#d93025' });
  chrome.action.setBadgeText({ text: recording ? 'REC' : '' });
}
chrome.runtime.onMessage.addListener((msg: Msg, _s, sendResponse) => {
  (async () => {
    if (msg.type === 'START') {
      if (recording) return sendResponse({ ok: false, error: 'Artıq qeyd gedir' });
      const tabId = msg.tabId ?? (await chrome.tabs.query({ active: true, currentWindow: true }))[0]?.id;
      if (!tabId || !(await chrome.tabs.get(tabId)).url?.startsWith('https://meet.google.com/'))
        return sendResponse({ ok: false, error: 'Aktiv tab Google Meet olmalıdır' });
      const streamId = await chrome.tabCapture.getMediaStreamId({ targetTabId: tabId });
      await ensureOffscreen();
      await chrome.runtime.sendMessage({ type: 'OFFSCREEN_START', streamId, withMic: msg.withMic } satisfies Msg);
      recording = true; startedAt = Date.now(); updateBadge();
      await chrome.storage.local.set({ recording, startedAt });
      sendResponse({ ok: true });
    } else if (msg.type === 'STOP') {
      if (recording) await chrome.runtime.sendMessage({ type: 'OFFSCREEN_STOP' } satisfies Msg);
      sendResponse({ ok: true });
    } else if (msg.type === 'RECORDING_DONE') {
      recording = false; startedAt = null; updateBadge();
      await chrome.storage.local.set({ recording, startedAt });
      await chrome.downloads.download({ url: msg.url, filename: msg.filename, saveAs: true });
      sendResponse({ ok: true });
    } else if (msg.type === 'GET_STATE') {
      const s = await chrome.storage.local.get(['recording', 'startedAt']);
      sendResponse({ recording: recording || !!s.recording, startedAt: startedAt ?? s.startedAt ?? null });
    }
  })().catch((e: Error) => {
    recording = false; startedAt = null; updateBadge();
    sendResponse({ ok: false, error: e.message });
  });
  return true;
});
