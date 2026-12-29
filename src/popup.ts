import type { Msg } from './types';
const btnStart = document.getElementById('start') as HTMLButtonElement;
const btnStop = document.getElementById('stop') as HTMLButtonElement;
const micChk = document.getElementById('mic') as HTMLInputElement;
const statusEl = document.getElementById('status') as HTMLDivElement;
const timerEl = document.getElementById('timer') as HTMLDivElement;
let timer: number | undefined;
function render(recording: boolean, startedAt: number | null): void {
  btnStart.disabled = recording; btnStop.disabled = !recording;
  statusEl.textContent = recording ? '🔴 Qeyd gedir...' : 'Hazır';
  clearInterval(timer);
  if (recording && startedAt) {
    timer = setInterval(() => {
      const s = Math.floor((Date.now() - startedAt) / 1000);
      timerEl.textContent = [Math.floor(s/3600), Math.floor(s%3600/60), s%60].map(n => String(n).padStart(2,'0')).join(':');
    }, 1000) as unknown as number;
  } else timerEl.textContent = '00:00:00';
}
btnStart.onclick = async () => {
  const res = await chrome.runtime.sendMessage({ type: 'START', withMic: micChk.checked } satisfies Msg) as { ok: boolean; error?: string };
  if (!res.ok) { statusEl.textContent = 'Xəta: ' + res.error; return; }
  const st = await chrome.runtime.sendMessage({ type: 'GET_STATE' } satisfies Msg) as unknown as { recording: boolean; startedAt: number | null };
  render(st.recording, st.startedAt);
};
btnStop.onclick = () => { chrome.runtime.sendMessage({ type: 'STOP' } satisfies Msg); };
chrome.runtime.sendMessage({ type: 'GET_STATE' } satisfies Msg)
  .then(st => { const s = st as unknown as { recording: boolean; startedAt: number | null }; render(s.recording, s.startedAt); });
