// Shows an error from api.js ({ status, message, fields }), or nothing
export default {
  props: ['error'],
  // If there's an error, show it. Otherwise, show nothing (the parent can hide this component).
  template: `<p v-if="error" class="error">{{ error.message }}</p>`,
};