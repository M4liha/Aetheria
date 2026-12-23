import { ref } from 'vue';

export const popups = ref([]);

// Show a message for 3 seconds (type = 'success' or 'error')
export function showPopup(message, type = 'success') {
  const popup = { id: Date.now() + Math.random(), message, type };
  popups.value.push(popup);

  setTimeout(() => {
    popups.value = popups.value.filter((p) => p.id !== popup.id);
  }, 3000);
}