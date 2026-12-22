import { ref, watch } from 'vue';
import { getWriter } from '../api.js';
import ArticleCard from '../components/ArticleCard.js';
import ErrorMessage from '../components/ErrorMessage.js';
import Avatar from '../components/Avatar.js';

// A writer's public page: name, username and published articles
export default {
  components: { ArticleCard, ErrorMessage, Avatar },
  props: ['id'],
  setup(props) {
    const writer = ref(null);
    const error = ref(null);
    const notFound = ref(false);

    async function load() {
      error.value = null;
      notFound.value = false;
      try {
        writer.value = await getWriter(props.id);
      } catch (e) {
        if (e.status === 404) notFound.value = true;
        else error.value = e;
      }
    }

    watch(() => props.id, load, { immediate: true });

    return { writer, error, notFound };
  },
  template: `
    <section v-if="notFound">
      <h1>Writer not found</h1>
      <RouterLink to="/">Back to home</RouterLink>
    </section>

    <ErrorMessage v-else-if="error" :error="error" />

    <section v-else-if="writer" class="writer-page">
      <header class="profile-header">
        <Avatar :user="writer" :size="96" />
        <div>
          <h1>{{ writer.first_name }} {{ writer.last_name }}</h1>
          <p class="profile-meta">
            <span class="username">@{{ writer.username }}</span>
            <span class="role-badge">{{ writer.user_role === 'author' ? '✦ Writer' : 'Reader' }}</span>
          </p>
        </div>
      </header>

      <h2>Published articles</h2>
      <ArticleCard v-for="article in writer.articles" :key="article.article_id" :article="article" />
      <p v-if="writer.articles.length === 0">No published articles yet.</p>

      <!--- Collection list (public only) --->
      <h2>Collections</h2>
      <ul v-if="writer.collections?.length" class="writer-collections">
        <li v-for="c in writer.collections" :key="c.collection_id">
          <RouterLink :to="'/collections/' + c.collection_id">{{ c.name }}</RouterLink>
          <small v-if="c.description">{{ c.description }}</small>
        </li>
      </ul>
      <p v-else>No public collections.</p>

    </section>
  `,
};