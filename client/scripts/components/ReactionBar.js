import { ref, watch } from 'vue';
import { getReactions, setReaction, clearReaction } from '../api.js';
import { session } from '../session.js';

const TYPES = [
  { type: 'like', icon: '👍' },
  { type: 'love', icon: '❤️' },
  { type: 'amazing', icon: '✨' },
  { type: 'sad', icon: '😢' },
  { type: 'hurt', icon: '💔' },
  { type: 'cry', icon: '😭' },
];

// Reaction buttons for an article or a comment (kind = 'articles' or 'comments')
export default {
  props: ['kind', 'id'],
  setup(props) {
    const counts = ref({});
    const mine = ref(null);
    const message = ref('');

    async function load() {
      try {
        const result = await getReactions(props.kind, props.id);
        counts.value = result.counts;
        mine.value = result.mine;
      } catch (e) {
        message.value = e.message;
      }
    }

    // Same reaction again = remove it; another one = replace it
    async function react(type) {
      message.value = '';
      if (!session.user) {
        message.value = 'Log in to react.';
        return;
      }
      try {
        const result = type === mine.value
          ? await clearReaction(props.kind, props.id)
          : await setReaction(props.kind, props.id, type);
        counts.value = result.counts;
        mine.value = result.mine;
      } catch (e) {
        message.value = e.message;
      }
    }

    watch(() => props.id, load, { immediate: true });

    return { TYPES, counts, mine, message, react };
  },
  template: `
    <div class="reactions">
      <button
        v-for="t in TYPES"
        :key="t.type"
        type="button"
        :class="{ active: mine === t.type }"
        @click="react(t.type)"
      >{{ t.icon }} {{ counts[t.type] ?? 0 }}</button>
      <span v-if="message" class="hint">{{ message }}</span>
    </div>
  `,
};