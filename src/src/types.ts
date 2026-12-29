export type Msg =
  | { type: 'START'; withMic: boolean; tabId?: number }
  | { type: 'STOP' } | { type: 'GET_STATE' }
  | { type: 'OFFSCREEN_START'; streamId: string; withMic: boolean }
  | { type: 'OFFSCREEN_STOP' }
  | { type: 'RECORDING_DONE'; url: string; filename: string };
