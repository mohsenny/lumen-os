import type { Brand } from './brands';

// The apps this person chose for each job. Lumen reads from these; changing a line here changes every icon.
export const DEFAULT_APPS = {
  mail: 'gmail',
  calendar: 'gcal',
  chat: 'teams',
  code: 'vscode',
  browser: 'chrome',
  music: 'spotify',
} as const satisfies Record<string, Brand>;

export type Role = keyof typeof DEFAULT_APPS;
