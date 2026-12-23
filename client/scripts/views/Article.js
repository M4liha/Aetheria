import { ref, computed, watch } from 'vue';
import DOMPurify from 'dompurify';
import {
  getArticle, getChapters, getComments,
  addComment, updateComment, deleteComment,
  getMyCollections, addToCollection,
} from '../api.js';
import { session } from '../session.js';
import ErrorMessage from '../components/ErrorMessage.js';
import ReactionBar from '../components/ReactionBar.js';
import Avatar from '../components/Avatar.js';

// One article: chapters with Previous / Next, reactions, comments, add to a collection
export default {
  components: { ErrorMessage, ReactionBar, Avatar },
  props: ['id'],
  setup(props) {
    const article = ref(null);
    const chapters = ref([]);
    const comments = ref([]);
    const current = ref(0);
    const error = ref(null);
    const notFound = ref(false);

    const newComment = ref('');
    const commentError = ref(null);
    const editingId = ref(null);
    const editText = ref('');

    const collections = ref([]);
    const chosenCollection = ref('');
    const collectionMessage = ref('');

    async function load() {
      error.value = null;
      notFound.value = false;
      current.value = 0;
      try {
        const [a, c, m] = await Promise.all([
          getArticle(props.id),
          getChapters(props.id),
          getComments(props.id),
        ]);
        article.value = a;
        chapters.value = c;
        comments.value = m;
        if (session.user) collections.value = await getMyCollections();
      } catch (e) {
        if (e.status === 404) notFound.value = true;
        else error.value = e;
      }
    }

    // Reload when the id in the address changes
    watch(() => props.id, load, { immediate: true });

    const chapter = computed(() => chapters.value[current.value] ?? null);
    // Never show HTML from the database without cleaning it first
    const chapterHtml = computed(() => DOMPurify.sanitize(chapter.value?.content?.html ?? ''));

    async function reloadComments() {
      comments.value = await getComments(props.id);
    }

    async function postComment() {
      commentError.value = null;
      try {
        await addComment(props.id, newComment.value);
        newComment.value = '';
        await reloadComments();
      } catch (e) {
        commentError.value = e;
      }
    }

    function startEdit(comment) {
      editingId.value = comment.comment_id;
      editText.value = comment.content;
    }

    async function saveEdit(comment) {
      commentError.value = null;
      try {
        await updateComment(comment.comment_id, editText.value);
        editingId.value = null;
        await reloadComments();
      } catch (e) {
        commentError.value = e;
      }
    }

    async function removeComment(comment) {
      if (!confirm('Delete this comment?')) return;
      commentError.value = null;
      try {
        await deleteComment(comment.comment_id);
        await reloadComments();
      } catch (e) {
        commentError.value = e;
      }
    }

    async function saveToCollection() {
      collectionMessage.value = '';
      try {
        await addToCollection(chosenCollection.value, article.value.article_id);
        collectionMessage.value = 'Added to your collection.';
      } catch (e) {
        collectionMessage.value = e.status === 409 ? 'Already in this collection.' : e.message;
      }
    }

    return {
      session, article, chapters, comments, current, error, notFound,
      chapter, chapterHtml,
      newComment, commentError, editingId, editText,
      postComment, startEdit, saveEdit, removeComment,
      collections, chosenCollection, collectionMessage, saveToCollection,
    };
  },
  template: `
    <section v-if="notFound">
      <h1>Article not found</h1>
      <p>It does not exist, or it is not published.</p>
      <RouterLink to="/">Back to home</RouterLink>
    </section>

    <ErrorMessage v-else-if="error" :error="error" />

    <article v-else-if="article" class="article-page">
    <div class="article-banner">
      <img v-if="article.cover_url" :src="article.cover_url" :alt="'Cover of ' + article.title">
      <span v-else class="default-cover" aria-hidden="true">✦</span>
    </div>
      <header>
        <h1>{{ article.title }}</h1>
        <p class="byline">
          by 
          <Avatar v-if="article.authors?.users" :user="article.authors.users" :size="28" />
          <RouterLink v-if="article.authors?.user_id" :to="'/writers/' + article.authors.user_id">@{{ article.authors.users?.username }}</RouterLink>
          <span v-else>someone</span>
        </p>
        <p v-if="article.description">{{ article.description }}</p>
        <p class="tags">
          <RouterLink v-for="tag in article.tags" :key="tag" :to="{ path: '/', query: { tag } }">#{{ tag }}</RouterLink>
        </p>
      </header>
      <!-- Chapters -->
      <nav v-if="chapters.length > 1" class="chapter-nav">
        <button
          v-for="(c, index) in chapters"
          :key="c.chapter_id"
          type="button"
          :class="{ active: index === current }"
          @click="current = index"
        >{{ c.number }}</button>
      </nav>

      <section v-if="chapter" class="chapter">
        <h2>Chapter {{ chapter.number }}<span v-if="chapter.chapter_title"> — {{ chapter.chapter_title }}</span></h2>
        <div class="ck-content" v-html="chapterHtml"></div>
        <p class="chapter-buttons">
          <button type="button" :disabled="current === 0" @click="current--">Previous</button>
          <button type="button" :disabled="current === chapters.length - 1" @click="current++">Next</button>
        </p>
      </section>
      <p v-else>No chapters yet.</p>
      
      <ReactionBar kind="articles" :id="article.article_id" />

      <!-- Add to a collection -->
      <section v-if="session.user" class="add-collection">
        <template v-if="collections.length">
          <select v-model="chosenCollection">
            <option value="" disabled>Add to a collection…</option>
            <option v-for="c in collections" :key="c.collection_id" :value="c.collection_id">{{ c.name }}</option>
          </select>
          <button type="button" :disabled="!chosenCollection" @click="saveToCollection">Add</button>
          <span v-if="collectionMessage" class="hint">{{ collectionMessage }}</span>
        </template>
        <p v-else class="hint">Create a collection on your <RouterLink to="/profile">profile</RouterLink> to save articles.</p>
      </section>

      <!-- Comments -->
      <section class="comments">
        <h2>Comments ({{ comments.length }})</h2>
        <ErrorMessage :error="commentError" />

        <div v-for="c in comments" :key="c.comment_id" class="comment">
          <p class="comment-author">
            <Avatar :user="c.users" :size="28" />
            @{{ c.users?.username ?? 'unknown' }}
          </p>

          <form v-if="editingId === c.comment_id" @submit.prevent="saveEdit(c)">
            <textarea v-model="editText" required></textarea>
            <button type="submit">Save</button>
            <button type="button" @click="editingId = null">Cancel</button>
          </form>
          <p v-else>{{ c.content }}</p>

          <ReactionBar kind="comments" :id="c.comment_id" />

          <p v-if="session.user?.id === c.user_id && editingId !== c.comment_id" class="comment-actions">
            <button type="button" @click="startEdit(c)">Edit</button>
            <button type="button" @click="removeComment(c)">Delete</button>
          </p>
        </div>

        <form v-if="session.user" @submit.prevent="postComment">
          <textarea v-model="newComment" placeholder="Write a comment…" required></textarea>
          <button type="submit">Post</button>
        </form>
        <p v-else class="hint"><RouterLink to="/login">Log in</RouterLink> to comment.</p>
      </section>
    </article>
  `,
};