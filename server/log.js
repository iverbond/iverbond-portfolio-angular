import { config } from './config.js';

const LEVELS = { error: 0, warn: 1, info: 2, debug: 3 };
const max = LEVELS[config.logLevel] ?? LEVELS.info;
const out = (lvl, args) => {
  if (LEVELS[lvl] > max) return;
  const line = `[${new Date().toISOString()}] ${lvl.toUpperCase()}`;
  (lvl === 'error' ? console.error : lvl === 'warn' ? console.warn : console.log)(line, ...args);
};

export const log = {
  error: (...a) => out('error', a),
  warn: (...a) => out('warn', a),
  info: (...a) => out('info', a),
  debug: (...a) => out('debug', a),
};
