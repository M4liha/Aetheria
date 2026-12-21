// One article in a list (links to its page)
export default {
  props: ['article'],
  template: `
    <article class="card">
      <h2><RouterLink :to="'/articles/' + article.article_id">{{ article.title }}</RouterLink></h2>
      <p v-if="article.description">{{ article.description }}</p>
      <p class="tags">
        <RouterLink v-for="tag in article.tags" :key="tag" :to="{ path: '/', query: { tag } }">#{{ tag }}</RouterLink>
      </p>
    </article>
  `,
};