import { ref, reactive, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { session, signOut } from '../session.js';
import { updateMe, getMyCollections, createCollection } from '../api.js';
import ErrorMessage from '../components/ErrorMessage.js';

// Profile of the person logged in: They can edit my names and username, my collections, log out
export default {
  components: { ErrorMessage },
  setup() {
    const router = useRouter();

    // Edit form, filled from the current profile
    const form = reactive({
      first_name: session.profile?.first_name ?? '',
      last_name: session.profile?.last_name ?? '',
      username: session.profile?.username ?? '',
    });
    const profileError = ref(null);
    const profileMessage = ref('');

    // Collections
    const collections = ref([]);
    const newCollection = reactive({ name: '', visibility: 'public' });
    const collectionError = ref(null);

    async function saveProfile() {
      profileError.value = null;
      profileMessage.value = '';
      try {
        session.profile = await updateMe({ ...form });
        profileMessage.value = 'Profile saved.';
      } catch (e) {
        profileError.value = e;
      }
    }

    async function loadCollections() {
      try {
        collections.value = await getMyCollections();
      } catch (e) {
        collectionError.value = e;
      }
    }

    async function addCollection() {
      collectionError.value = null;
      try {
        await createCollection({ ...newCollection });
        newCollection.name = '';
        await loadCollections();
      } catch (e) {
        collectionError.value = e;
      }
    }

    async function logOut() {
      await signOut();
      router.push('/');
    }

    onMounted(loadCollections);

    return {
      session, form, profileError, profileMessage, saveProfile,
      collections, newCollection, collectionError, addCollection, logOut,
    };
  },
  template: `
    <section class="profile-page">
      <h1>{{ session.profile?.first_name }} {{ session.profile?.last_name }}</h1>
      <p>@{{ session.profile?.username }} · {{ session.profile?.user_role === 'author' ? 'Writer' : 'Reader' }}</p>
      <p>{{ session.user?.email }}</p>

      <!-- Edit my info -->
      <h2>Edit my profile</h2>
      <ErrorMessage v-if="!Object.keys(profileError?.fields ?? {}).length" :error="profileError" />
      <form @submit.prevent="saveProfile">
        <label>First name
          <input v-model="form.first_name" required>
          <small v-if="profileError?.fields?.first_name">{{ profileError.fields.first_name }}</small>
        </label>
        <label>Last name
          <input v-model="form.last_name" required>
          <small v-if="profileError?.fields?.last_name">{{ profileError.fields.last_name }}</small>
        </label>
        <label>Username
          <input v-model="form.username" required>
          <small v-if="profileError?.fields?.username">{{ profileError.fields.username }}</small>
        </label>
        <button type="submit">Save</button>
        <span v-if="profileMessage" class="hint">{{ profileMessage }}</span>
      </form>

      <!-- My collections -->
      <h2>My collections</h2>
      <ErrorMessage :error="collectionError" />
      <ul v-if="collections.length">
        <li v-for="c in collections" :key="c.collection_id">
          <RouterLink :to="'/collections/' + c.collection_id">{{ c.name }}</RouterLink>
          <small> · {{ c.visibility }}</small>
        </li>
      </ul>
      <p v-else>No collections yet.</p>

      <form @submit.prevent="addCollection">
        <label>New collection
          <input v-model="newCollection.name" placeholder="Favourites" required>
        </label>
        <select v-model="newCollection.visibility">
          <option value="public">Public</option>
          <option value="unlisted">Unlisted</option>
          <option value="private">Private</option>
        </select>
        <button type="submit">Create</button>
      </form>
    </section>
  `,
};