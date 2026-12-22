import { computed } from 'vue';

// A user's picture, or their first letter in a circle when they have none
export default {
  props: {
    user: { type: Object, default: null },   // needs username and avatar_url
    size: { type: Number, default: 40 },     // in pixels
  },
  setup(props) {
    const initial = computed(() =>
      (props.user?.username ?? '?').charAt(0).toUpperCase()
    );
    const style = computed(() => ({
      width: props.size + 'px',
      height: props.size + 'px',
      fontSize: props.size * 0.45 + 'px',
    }));
    return { initial, style };
  },
  template: `
    <img
      v-if="user?.avatar_url"
      :src="user.avatar_url"
      :alt="'@' + user.username"
      class="avatar"
      :style="style"
    >
    <span v-else class="avatar avatar-default" :style="style" aria-hidden="true">{{ initial }}</span>
  `,
};