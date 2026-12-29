import type { Msg } from './types';
let recording = false;
function mount(): void {
  if (document.getElementById('meet-rec-btn')) return;
  const btn = document.createElement('button');
  btn.id = 'meet-rec-btn'; btn.textContent = '🔴 Qeyd et';
  Object.assign(btn.style, { position: 'fixed', bottom: '90px', right: '20px', zIndex: '999999', background: '#d93025', color: '#fff', border: 'none', borderRadius: '24px', padding: '10px 18px', fontSize: '14px', fontWeight: '600', cursor: 'pointer' });
  btn.onclick = async () => {
    if (!recording) {
      const r = await chrome.runtime.sendMessage({ type: 'START', withMic: false } satisfies Msg) as { ok: boolean; error?: string };
      if (r.ok) { recording = true; btn.textContent = '⏹ Durdur'; } else alert(r.error);
    } else {
      chrome.runtime.sendMessage({ type: 'STOP' } satisfies Msg);
      recording = false; btn.textContent = '🔴 Qeyd et';
    }
  };
  document.body.appendChild(btn);
}
setInterval(mount, 3000);
