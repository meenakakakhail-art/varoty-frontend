import { useSyncExternalStore } from "react";

let isOpenState = false;
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot() {
  return isOpenState;
}

function notify() {
  listeners.forEach((listener) => listener());
}

export const adminMobileMenuStore = {
  open: () => {
    isOpenState = true;
    notify();
  },
  close: () => {
    isOpenState = false;
    notify();
  },
  toggle: () => {
    isOpenState = !isOpenState;
    notify();
  },
};

export function useAdminMobileMenu() {
  const isOpen = useSyncExternalStore(subscribe, getSnapshot, () => false);
  return {
    isOpen,
    open: adminMobileMenuStore.open,
    close: adminMobileMenuStore.close,
    toggle: adminMobileMenuStore.toggle,
  };
}
