import { useRouter } from 'vue-router';
import { session, signOut } from '../session.js';
import Avatar from './Avatar.js';
import {theme, toggleTheme} from '../theme.js';

// Top bar on every screen (changes when you log in)
export default {
  components: { Avatar },
  setup() {
    const router = useRouter();

    async function logOut() {
      await signOut();
      router.push('/');
    }

    return { session, logOut, theme, toggleTheme };
  },
  template: `
    <header>
      <h1><RouterLink to="/">Aetheria</RouterLink></h1>
      <nav>
      <button type="button" class="theme-toggle" @click="toggleTheme">
        <img
          :src="theme === 'dark' ? 'images/sun.svg' : 'images/moon.svg'"
          :alt="theme === 'dark' ? 'Light mode' : 'Dark mode'">
      </button>
        <RouterLink to="/">Home</RouterLink>
        <template v-if="session.user">
          <RouterLink to="/write">Write</RouterLink>
          <RouterLink to="/profile" class="nav-profile">
            <Avatar :user="session.profile" :size="32" />
            @{{ session.profile?.username }}
          </RouterLink>
          <button type="button" @click="logOut">Log out</button>
        </template>
        <template v-else>
          <RouterLink to="/login">Log in</RouterLink>
          <RouterLink to="/register">Sign up</RouterLink>
        </template>
      </nav>
    </header>
  `,
};