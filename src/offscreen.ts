import type { Msg } from './types';
let recorder: MediaRecorder | null = null;
let chunks: BlobPart[] = [];
let tabStream: MediaStream | null = null, micStream: MediaStream | null = null;
let audioCtx: AudioContext | null = null, startedAt = 0;
const pickMime = () => ['video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'].find(m => MediaRecorder.isTypeSupported(m)) || 'video/webm';

async function start(streamId: string, withMic: boolean): Promise<void> {
  tabStream = await navigator.mediaDevices.getUserMedia({
    audio: { mandatory: { chromeMediaSource: 'tab', chromeMediaSourceId: streamId } } as MediaTrackConstraints,
    video: { mandatory: { chromeMediaSource: 'tab', chromeMediaSourceId: streamId, maxWidth: 1920, maxHeight: 1080, maxFrameRate: 30 } } as MediaTrackConstraints
  });
  audioCtx = new AudioContext();
  const dest = audioCtx.createMediaStreamDestination();
  audioCtx.createMediaStreamSource(tabStream).connect(dest);
  if (withMic) {
    micStream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
    audioCtx.createMediaStreamSource(micStream).connect(dest);
  }
  const combined = new MediaStream([...tabStream.getVideoTracks(), ...dest.stream.getAudioTracks()]);
  chunks = []; startedAt = Date.now();
  recorder = new MediaRecorder(combined, { mimeType: pickMime(), videoBitsPerSecond: 5_000_000 });
  recorder.ondataavailable = e => { if (e.data.size) chunks.push(e.data); };
  recorder.onstop = () => {
    const blob = new Blob(chunks, { type: 'video/webm' });
    const stamp = new Date(startedAt).toISOString().replace(/[:T]/g, '-').slice(0, 19);
    chrome.runtime.sendMessage({ type: 'RECORDING_DONE', url: URL.createObjectURL(blob), filename: `meet-recording-${stamp}.webm` } satisfies Msg);
    tabStream?.getTracks().forEach(t => t.stop());
    micStream?.getTracks().forEach(t => t.stop());
    audioCtx?.close();
  };
  recorder.start(1000);
}
chrome.runtime.onMessage.addListener((msg: Msg) => {
  if (msg.type === 'OFFSCREEN_START') start(msg.streamId, msg.withMic).catch(console.error);
  else if (msg.type === 'OFFSCREEN_STOP' && recorder && recorder.state !== 'inactive') recorder.stop();
});
