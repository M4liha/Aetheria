import { computed } from 'vue';

// 1 article in a list: cover on the left, text in the middle, parts/chapters count on the right
export default {
  props: ['article'],
  setup(props) {
    // Supabase sends the count as chapters: [{ count: 3 }]
    const parts = computed(() => props.article.chapters?.[0]?.count ?? 0);
    return { parts };
  },
  template: `
    <article class="card article-card">
      <RouterLink :to="'/articles/' + article.article_id" class="card-cover">
        <img v-if="article.cover_url" :src="article.cover_url" :alt="'Cover of ' + article.title">
        <span v-else class="default-cover" aria-hidden="true">✦</span>
      </RouterLink>

      <div class="card-body">
        <h2><RouterLink :to="'/articles/' + article.article_id">{{ article.title }}</RouterLink></h2>
        <p v-if="article.description" class="card-description">{{ article.description }}</p>
        <p v-if="article.tags?.length" class="tags">
          <RouterLink v-for="tag in article.tags" :key="tag" :to="{ path: '/', query: { tag } }">#{{ tag }}</RouterLink>
        </p>
      </div>

      <p class="card-parts">
        <strong>{{ parts }}</strong>
        <span>{{ parts === 1 ? 'part' : 'parts' }}</span>
      </p>
    </article>
  `,
};