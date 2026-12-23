import { ref, computed, onMounted } from 'vue';
import { getMyArticles, deleteArticle, becomeAuthor } from '../api.js';
import { session, isAuthor } from '../session.js';
import ErrorMessage from '../components/ErrorMessage.js';
import { showPopup } from '../popup.js';

// Writer: my articles (drafts included). Reader: become a writer.
export default {
  components: { ErrorMessage },
  setup() {
    const articles = ref([]);
    const filter = ref('all');
    const error = ref(null);
    const busy = ref(false);

    async function load() {
      if (!isAuthor()) return;
      error.value = null;
      try {
        articles.value = await getMyArticles();
      } catch (e) {
        error.value = e;
      }
    }

    // Only the articles with the chosen status
    const shown = computed(() =>
      filter.value === 'all'
        ? articles.value
        : articles.value.filter((a) => a.status === filter.value)
    );

    async function becomeWriter() {
      error.value = null;
      busy.value = true;
      try {
        session.profile = await becomeAuthor();
        await load();
        showPopup('You have become a writer!🎉');
      } catch (e) {
        error.value = e;
      } finally {
        busy.value = false;
      }
    }

    async function remove(article) {
      if (!confirm(`Delete "${article.title}" and all its chapters?`)) return;
      error.value = null;
      try {
        await deleteArticle(article.article_id);
        await load();
        showPopup('Article deleted.');
      } catch (e) {
        error.value = e;
      }
    }

    onMounted(load);

    return { isAuthor, articles, filter, shown, error, busy, becomeWriter, remove };
  },
  template: `
    <section>
      <ErrorMessage :error="error" />

      <!-- Reader -->
      <template v-if="!isAuthor()">
        <h1>Become a writer</h1>
        <p>Have a story to tell, a thought to express? Share it with everyone.</p>
        <button type="button" :disabled="busy" @click="becomeWriter">Become a writer</button>
      </template>

      <!-- Writer -->
      <template v-else>
        <h1>My articles</h1>
        <p><RouterLink to="/write/new" class="button-link">+ New article</RouterLink></p>

        <label>Show
          <select v-model="filter">
            <option value="all">All</option>
            <option value="draft">Drafts</option>
            <option value="published">Published</option>
            <option value="archived">Archived</option>
          </select>
        </label>

        <table v-if="shown.length">
          <thead>
            <tr><th></th><th>Title</th><th>Status</th><th>Visibility</th><th></th></tr>
          </thead>
          <tbody>
            <tr v-for="a in shown" :key="a.article_id">
              <td class="cover-cell">
                <RouterLink :to="'/write/' + a.article_id" class="mini-cover">
                  <img v-if="a.cover_url" :src="a.cover_url" :alt="'Cover of ' + a.title">
                  <span v-else class="default-cover" aria-hidden="true">✦</span>
                </RouterLink>
              </td>
              <td><RouterLink :to="'/articles/' + a.article_id">{{ a.title }}</RouterLink></td>
              <td>{{ a.status }}</td>
              <td>{{ a.visibility }}</td>
              <td>
                <RouterLink :to="'/write/' + a.article_id">Edit</RouterLink>
                <button type="button" @click="remove(a)">Delete</button>
              </td>
            </tr>
          </tbody>
        </table>
        <p v-else>No articles here yet.</p>
      </template>
    </section>
  `,
};