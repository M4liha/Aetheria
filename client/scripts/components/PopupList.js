import { popups } from '../popup.js';

// The messages in a corner of the screen
export default {
  setup() {
    return { popups };
  },
  template: `
    <div class="popups" aria-live="polite">
      <p v-for="p in popups" :key="p.id" :class="['popup', p.type]">{{ p.message }}</p>
    </div>
  `,
};