import { ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { signIn } from '../session.js';
import ErrorMessage from '../components/ErrorMessage.js';

// Log in with email + password, then go back where the user was going
export default {
  components: { ErrorMessage },
  setup() {
    const route = useRoute();
    const router = useRouter();
    const email = ref('');
    const password = ref('');
    const error = ref(null);
    const busy = ref(false);

    async function submit() {
      error.value = null;
      busy.value = true;
      try {
        await signIn(email.value, password.value);
        router.push(route.query.redirect || '/');
      } catch (e) {
        error.value = e;
      } finally {
        busy.value = false;
      }
    }

    return { email, password, error, busy, submit };
  },
  template: `
    <section class="form-page">
      <h1>Log in</h1>
      <ErrorMessage :error="error" />
      <form @submit.prevent="submit">
        <label>Email <input v-model="email" type="email" required></label>
        <label>Password <input v-model="password" type="password" required></label>
        <button type="submit" :disabled="busy">Log in</button>
      </form>
      <p>No account yet? <RouterLink to="/register">Sign up</RouterLink></p>
    </section>
  `,
};