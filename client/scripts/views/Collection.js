import { ref, computed, watch } from 'vue';
import { useRouter } from 'vue-router';
import { getCollection, moveInCollection, removeFromCollection, deleteCollection } from '../api.js';
import { session } from '../session.js';
import ErrorMessage from '../components/ErrorMessage.js';
import { showPopup } from '../popup.js';

// One collection: its articles in order; the owner can reorder, remove, delete
export default {
  components: { ErrorMessage },
  props: ['id'],
  setup(props) {
    const router = useRouter();
    const collection = ref(null);
    const error = ref(null);
    const notFound = ref(false);

    async function load() {
      error.value = null;
      notFound.value = false;
      try {
        collection.value = await getCollection(props.id);
      } catch (e) {
        if (e.status === 404) notFound.value = true;
        else error.value = e;
      }
    }

    const isOwner = computed(() => session.user?.id === collection.value?.user_id);

    // Swap an article with its neighbour (direction -1 = up, +1 = down)
    async function move(index, direction) {
      const items = collection.value.articles;
      const other = index + direction;
      if (other < 0 || other >= items.length) return;
      error.value = null;
      try {
        await moveInCollection(props.id, items[index].article_id, other);
        await moveInCollection(props.id, items[other].article_id, index);
        await load();
      } catch (e) {
        error.value = e;
      }
    }

    async function remove(item) {
      if (!confirm(`Remove "${item.articles?.title}" from this collection?`)) return;
      error.value = null;
      try {
        await removeFromCollection(props.id, item.article_id);
        await load();
        showPopup('Removed from your collection.');
      } catch (e) {
        error.value = e;
      }
    }

    async function removeCollection() {
      if (!confirm('Delete this whole collection?')) return;
      error.value = null;
      try {
        await deleteCollection(props.id);
        showPopup('Collection deleted.');
        router.push('/profile');
      } catch (e) {
        error.value = e;
      }
    }

    watch(() => props.id, load, { immediate: true });

    return { collection, error, notFound, isOwner, move, remove, removeCollection };
  },
  template: `
    <section v-if="notFound">
      <h1>Collection not found</h1>
      <p>It does not exist, or it is private.</p>
      <RouterLink to="/">Back to home</RouterLink>
    </section>

    <section v-else-if="collection" class="collection-page">
      <h1>{{ collection.name }}</h1>
      <p class="byline">
        by
        <RouterLink v-if="collection.user_id" :to="'/writers/' + collection.user_id">@{{ collection.users?.username }}</RouterLink>
        · {{ collection.visibility }}
        </p>
      <p v-if="collection.description">{{ collection.description }}</p>

      <ErrorMessage :error="error" />

      <ol v-if="collection.articles.length">
        <li v-for="(item, index) in collection.articles" :key="item.article_id">
          <RouterLink :to="'/articles/' + item.article_id">{{ item.articles?.title }}</RouterLink>
          <template v-if="isOwner">
            <button type="button" :disabled="index === 0" @click="move(index, -1)">↑</button>
            <button type="button" :disabled="index === collection.articles.length - 1" @click="move(index, 1)">↓</button>
            <button type="button" @click="remove(item)">Remove</button>
          </template>
        </li>
      </ol>
        <p v-else-if="isOwner">This collection is empty. Add articles from their page.</p>
        <p v-else>This collection is empty.</p>

      <p v-if="isOwner">
        <button type="button" @click="removeCollection">Delete collection</button>
      </p>
    </section>

    <ErrorMessage v-else :error="error" />
  `,
};