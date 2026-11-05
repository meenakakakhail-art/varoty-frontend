import { useSyncExternalStore } from "react";

const STORAGE_KEY = "varoty_admin_sidebar_hidden";

function getInitialHiddenState(): boolean {
  if (typeof window !== "undefined") {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored !== null) {
      return stored === "true";
    }
  }
  return false;
}

let isHiddenState = getInitialHiddenState();
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot() {
  return isHiddenState;
}

function notify() {
  if (typeof window !== "undefined") {
    localStorage.setItem(STORAGE_KEY, String(isHiddenState));
  }
  listeners.forEach((listener) => listener());
}

export const adminSidebarStore = {
  show: () => {
    isHiddenState = false;
    notify();
  },
  hide: () => {
    isHiddenState = true;
    notify();
  },
  toggle: () => {
    isHiddenState = !isHiddenState;
    notify();
  },
};

export function useAdminSidebar() {
  const isHidden = useSyncExternalStore(subscribe, getSnapshot, () => false);
  return {
    isHidden,
    show: adminSidebarStore.show,
    hide: adminSidebarStore.hide,
    toggle: adminSidebarStore.toggle,
  };
}
