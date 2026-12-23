import { ref } from 'vue';

const KEY = 'aetheria-theme';

// 'light' or 'dark' — reactive, so the header's icon updates by itself
export const theme = ref(localStorage.getItem(KEY) ?? 'light');

// Put the theme on <html>, remember it, update the ref
export function applyTheme(value) {
  document.documentElement.dataset.theme = value;
  localStorage.setItem(KEY, value);
  theme.value = value;
}

// Switch to the other theme
export function toggleTheme() {
  applyTheme(theme.value === 'dark' ? 'light' : 'dark');
}

// Apply the saved theme as soon as this file is loaded
applyTheme(theme.value);