import { session } from '../session.js';

// Top bar with the logo and login/logout buttons for every page
export default {
  setup() {
    return { session };
  },
  template: `
    <header>
      <h1><RouterLink to="/">Aetheria</RouterLink></h1>
      <nav>
        <RouterLink to="/">Home</RouterLink>
        <template v-if="session.user">
          <RouterLink to="/write">Write</RouterLink>
          <RouterLink to="/profile">@{{ session.profile?.username }}</RouterLink>
        </template>
        <template v-else>
          <RouterLink to="/login">Log in</RouterLink>
          <RouterLink to="/register">Sign up</RouterLink>
        </template>
      </nav>
    </header>
  `,
};