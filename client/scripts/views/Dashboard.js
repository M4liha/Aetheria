import { ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { getArticles } from '../api.js';
import ArticleCard from '../components/ArticleCard.js';
import ErrorMessage from '../components/ErrorMessage.js';

// Home: published articles, search by title, filter by tag
export default {
  components: { ArticleCard, ErrorMessage },
  setup() {
    const route = useRoute();
    const router = useRouter();
    const articles = ref([]);
    const error = ref(null);
    const search = ref('');

    async function load() {
      error.value = null;
      search.value = route.query.q ?? '';
      try {
        articles.value = await getArticles({ q: route.query.q, tag: route.query.tag });
      } catch (e) {
        error.value = e;
      }
    }

    function submit() {
      router.push({ path: '/', query: search.value ? { q: search.value } : {} });
    }

    watch(() => route.query, load, { immediate: true });

    return { route, articles, error, search, submit };
  },
  template: `
    <section>
      <h1>Welcome to Aetheria</h1>

      <form @submit.prevent="submit">
        <input v-model="search" type="search" placeholder="Search by title">
        <button type="submit">Search</button>
      </form>

      <p v-if="route.query.tag" class="active-filter">
        Showing
        <span class="filter-chip">
          #{{ route.query.tag }}
          <RouterLink to="/" class="filter-clear" aria-label="Remove the tag filter">×</RouterLink>
        </span>
      </p>

      <ErrorMessage :error="error" />

      <ArticleCard v-for="article in articles" :key="article.article_id" :article="article" />
      <p v-if="!error && articles.length === 0">No articles yet.</p>
    </section>
  `,
};