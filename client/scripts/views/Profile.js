import { ref, reactive, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { session } from '../session.js';
import { updateMe, getMyCollections, createCollection } from '../api.js';
import ErrorMessage from '../components/ErrorMessage.js';
import Avatar from '../components/Avatar.js';
import { uploadImage } from '../images.js';

// Profile of the person logged in: They can edit my names and username, my collections, log out
export default {
  components: { ErrorMessage, Avatar },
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

        // Profile picture
    const avatarError = ref(null);
    const avatarBusy = ref(false);

    // Send my current names + the new picture link (the server requires the names)
    async function saveAvatar(link) {
      session.profile = await updateMe({
        first_name: session.profile.first_name,
        last_name: session.profile.last_name,
        username: session.profile.username,
        avatar_url: link,
      });
    }

    async function changeAvatar(event) {
      const file = event.target.files[0];
      event.target.value = '';   // lets you choose the same file again later
      if (!file) return;
      avatarError.value = null;
      avatarBusy.value = true;
      try {
        const link = await uploadImage('avatars', file);
        await saveAvatar(link);
      } catch (e) {
        avatarError.value = e;
      } finally {
        avatarBusy.value = false;
      }
    }

    async function removeAvatar() {
      avatarError.value = null;
      try {
        await saveAvatar(null);
      } catch (e) {
        avatarError.value = e;
      }
    }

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

    onMounted(loadCollections);

    return {
      session, form, profileError, profileMessage, saveProfile,
      collections, newCollection, collectionError, addCollection,
      avatarError, avatarBusy, changeAvatar, removeAvatar,
    };
  },
  template: `
    <section class="profile-page">
      <header class="profile-header">
        <Avatar :user="session.profile" :size="96" />
        <div>
          <h1>{{ session.profile?.first_name }} {{ session.profile?.last_name }}</h1>
          <p class="profile-meta">
            <span class="username">@{{ session.profile?.username }}</span>
            <span class="role-badge">{{ session.profile?.user_role === 'author' ? '✦ Writer' : 'Reader' }}</span>
          </p>
          <p class="email">{{ session.user?.email }}</p>

          <div class="avatar-actions">
            <label class="button-link">
              {{ avatarBusy ? 'Uploading…' : 'Change picture' }}
              <input type="file" accept="image/png,image/jpeg,image/webp,image/gif" hidden :disabled="avatarBusy" @change="changeAvatar">
            </label>
            <button v-if="session.profile?.avatar_url" type="button" class="secondary" @click="removeAvatar">Remove</button>
          </div>
          <ErrorMessage :error="avatarError" />
        </div>
      </header>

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