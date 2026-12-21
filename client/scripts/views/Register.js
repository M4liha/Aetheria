import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { signUp } from '../session.js';
import ErrorMessage from '../components/ErrorMessage.js';

// Create an account 
export default {
  components: { ErrorMessage },
  setup() {
    const router = useRouter();
    const form = ref({
      first_name: '',
      last_name: '',
      username: '',
      email: '',
      password: '',
      user_role: 'member',
    });
    const error = ref(null);
    const busy = ref(false);
    const checkEmail = ref(false);

    async function submit() {
      error.value = null;
      const username = form.value.username.trim().toLowerCase();
      if (!/^[a-z0-9_]{3,30}$/.test(username)) {
        error.value = { message: 'Username: 3 to 30 letters, numbers or _.' };
        return;
      }
      busy.value = true;
      try {
        const ready = await signUp({ ...form.value, username });
        if (ready) router.push('/');
        else checkEmail.value = true;
      } catch (e) {
        error.value = e;
      } finally {
        busy.value = false;
      }
    }

    return { form, error, busy, checkEmail, submit };
  },
  template: `
    <section class="form-page">
      <h1>Sign up</h1>

      <p v-if="checkEmail">Check your email to confirm your account, then log in.</p>

      <template v-else>
        <ErrorMessage :error="error" />
        <form @submit.prevent="submit">
          <label>First name <input v-model="form.first_name" required></label>
          <label>Last name <input v-model="form.last_name" required></label>
          <label>Username <input v-model="form.username" required></label>
          <label>Email <input v-model="form.email" type="email" required></label>
          <label>Password <input v-model="form.password" type="password" minlength="6" required></label>

          <fieldset>
            <legend>I want to…</legend>
            <label><input v-model="form.user_role" type="radio" value="member"> Read</label>
            <label><input v-model="form.user_role" type="radio" value="author"> Write</label>
          </fieldset>

          <button type="submit" :disabled="busy">Create my account</button>
        </form>
        <p>Already have an account? <RouterLink to="/login">Log in</RouterLink></p>
      </template>
    </section>
  `,
};