import type { PlanFeature } from './planTypes';

let requestedFeature: PlanFeature | null = null;
const listeners = new Set<() => void>();

const notify = () => listeners.forEach((listener) => listener());

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

const getFeature = () => requestedFeature;

const request = (feature: PlanFeature) => {
  requestedFeature = feature;
  notify();
};

const close = () => {
  requestedFeature = null;
  notify();
};

const upgradeStore = {
  subscribe,
  getFeature,
  request,
  close,
};

export { upgradeStore };
