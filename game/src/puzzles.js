// Owns puzzle answers and validation for the clock, safe, and moon locks.
import { CLOCK_ANSWER, SAFE_ANSWER, MOON_ANSWER } from './state.js';

export function checkClockTime(hour, minute) {
  return Number(hour) === CLOCK_ANSWER.hour && Number(minute) === CLOCK_ANSWER.minute;
}

export function checkSafeCode(code) {
  return String(code) === SAFE_ANSWER;
}

export function checkMoonOrder(order) {
  return Array.isArray(order) && order.length === MOON_ANSWER.length && order.every((v, i) => v === MOON_ANSWER[i]);
}

export function moonNext(value) {
  const order = ['new', 'crescent', 'half', 'full'];
  return order[(order.indexOf(value) + 1) % order.length];
}

export function formatMoon(value) {
  return value[0].toUpperCase() + value.slice(1);
}
