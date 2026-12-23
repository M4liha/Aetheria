import { ref, reactive, onMounted, onBeforeUnmount } from 'vue';
import { useRouter } from 'vue-router';
import {
  ClassicEditor, Essentials, Paragraph, Heading, Bold, Italic, Underline,
  Strikethrough, Highlight, Link, List, BlockQuote, Alignment,
} from 'ckeditor5';
import { CKEDITOR_LICENSE_KEY } from '../config.js';
import {
  getArticle, createArticle, updateArticle,
  getChapters, createChapter, updateChapter, deleteChapter,
} from '../api.js';
import ErrorMessage from '../components/ErrorMessage.js';
import { uploadImage } from '../images.js';

// Create or edit an article, then write its chapters with CKEditor
export default {
  components: { ErrorMessage },
  props: ['id'],
  setup(props) {
    const router = useRouter();

    // Article details
    const articleId = ref(props.id ?? null);
    const form = reactive({ title: '', description: '', status: 'draft', 
        visibility: 'public', tags: '', cover_url: null });
    const articleError = ref(null);
    const articleMessage = ref('');

    // Chapters
    const chapters = ref([]);
    const selected = ref(null); // a chapter_id, 'new', or null (nothing open)
    const chapterForm = reactive({ number: 1, chapter_title: '' });
    const chapterError = ref(null);
    const chapterMessage = ref('');

    // CKEditor: a plain variable, NOT ref() (Vue's proxy breaks the editor)
    const editorEl = ref(null);
    let editor = null;

    async function loadArticle() {
      try {
        const article = await getArticle(articleId.value);
        form.title = article.title;
        form.description = article.description ?? '';
        form.status = article.status;
        form.visibility = article.visibility;
        form.tags = (article.tags ?? []).join(', ');
        form.cover_url = article.cover_url ?? null;
        chapters.value = await getChapters(articleId.value);
      } catch (e) {
        articleError.value = e;
      }
    }

    // Cover: upload now & save with "Save article"
    const coverError = ref(null);
    const coverBusy = ref(false);

    async function changeCover(event) {
      const file = event.target.files[0];
      event.target.value = '';
      if (!file) return;
      coverError.value = null;
      coverBusy.value = true;
      try {
        form.cover_url = await uploadImage('covers', file);
      } catch (e) {
        coverError.value = e;
      } finally {
        coverBusy.value = false;
      }
    }

    function removeCover() {
      form.cover_url = null;
    }

    async function saveArticle() {
      articleError.value = null;
      articleMessage.value = '';
      const data = {
        title: form.title,
        description: form.description,
        status: form.status,
        visibility: form.visibility,
        tags: form.tags.split(',').map((t) => t.trim()).filter(Boolean),
        cover_url: form.cover_url,
      };
      try {
        if (articleId.value) {
          await updateArticle(articleId.value, data);
        } else {
          const created = await createArticle(data);
          articleId.value = created.article_id;
          router.replace('/write/' + created.article_id);
        }
        articleMessage.value = 'Saved.';
      } catch (e) {
        articleError.value = e;
      }
    }

    function openChapter(chapter) {
      chapterError.value = null;
      chapterMessage.value = '';
      selected.value = chapter.chapter_id;
      chapterForm.number = chapter.number;
      chapterForm.chapter_title = chapter.chapter_title;
      editor.setData(chapter.content?.html ?? '');
    }

    function newChapter() {
      chapterError.value = null;
      chapterMessage.value = '';
      selected.value = 'new';
      chapterForm.number = chapters.value.length
        ? Math.max(...chapters.value.map((c) => c.number)) + 1
        : 1;
      chapterForm.chapter_title = '';
      editor.setData('');
    }

    async function saveChapter() {
      chapterError.value = null;
      chapterMessage.value = '';
      const data = {
        number: chapterForm.number,
        chapter_title: chapterForm.chapter_title,
        content: editor.getData(),
      };
      try {
        if (selected.value === 'new') {
          const created = await createChapter(articleId.value, data);
          selected.value = created.chapter_id;
        } else {
          await updateChapter(selected.value, data);
        }
        chapters.value = await getChapters(articleId.value);
        chapterMessage.value = 'Chapter saved.';
      } catch (e) {
        chapterError.value = e;
      }
    }

    async function removeChapter() {
      if (!confirm('Delete this chapter?')) return;
      chapterError.value = null;
      try {
        await deleteChapter(selected.value);
        selected.value = null;
        chapters.value = await getChapters(articleId.value);
      } catch (e) {
        chapterError.value = e;
      }
    }

    onMounted(async () => {
      editor = await ClassicEditor.create(editorEl.value, {
        licenseKey: CKEDITOR_LICENSE_KEY,
        plugins: [Essentials, Paragraph, Heading, Bold, Italic, Underline,
          Strikethrough, Highlight, Link, List, BlockQuote, Alignment],
        toolbar: ['undo', 'redo', '|', 'heading', '|', 'bold', 'italic', 'underline',
          'strikethrough', 'highlight', '|', 'link', 'bulletedList', 'numberedList',
          'blockQuote', 'alignment'],
      });
      if (articleId.value) await loadArticle();
    });

    // Without this, a second editor appears when you come back to the page
    onBeforeUnmount(() => {
      editor?.destroy();
      editor = null;
    });

    return {
      articleId, form, articleError, articleMessage, saveArticle,
      chapters, selected, chapterForm, chapterError, chapterMessage,
      openChapter, newChapter, saveChapter, removeChapter, editorEl,
      coverError, coverBusy, changeCover, removeCover,
    };
  },
  template: `
    <section class="editor-page">
      <p><RouterLink to="/write">← My articles</RouterLink></p>
      <h1>{{ articleId ? 'Edit article' : 'New article' }}</h1>

      <!-- Article details -->
      <ErrorMessage :error="articleError" />
      <form @submit.prevent="saveArticle">

      <!-- Cover -->
        <div class="cover-picker">
          <div class="cover-preview">
            <img v-if="form.cover_url" :src="form.cover_url" alt="Cover preview">
            <span v-else class="default-cover" aria-hidden="true">✦</span>
          </div>
          <div class="cover-actions">
            <p class="cover-label">Cover</p>
            <label class="button-link">
              {{ coverBusy ? 'Uploading…' : (form.cover_url ? 'Change cover' : 'Choose cover') }}
              <input type="file" accept="image/png,image/jpeg,image/webp" hidden :disabled="coverBusy" @change="changeCover">
            </label>
            <button v-if="form.cover_url" type="button" class="secondary" @click="removeCover">Remove</button>
            <small class="hint">PNG, JPEG or WebP, max 5 MB. Saved with "Save article".</small>
            <ErrorMessage :error="coverError" />
            <small v-if="articleError?.fields?.cover_url">{{ articleError.fields.cover_url }}</small>
          </div>
        </div>

        <!-- Article fields -->
        <label>Title
          <input v-model="form.title" required>
          <small v-if="articleError?.fields?.title">{{ articleError.fields.title }}</small>
        </label>
        <label>Description
          <textarea v-model="form.description"></textarea>
          <small v-if="articleError?.fields?.description">{{ articleError.fields.description }}</small>
        </label>
        <label>Status
          <select v-model="form.status">
            <option value="draft">Draft</option>
            <option value="published">Published</option>
            <option value="archived">Archived</option>
          </select>
        </label>
        <label>Visibility
          <select v-model="form.visibility">
            <option value="public">Public</option>
            <option value="unlisted">Unlisted (link only)</option>
            <option value="private">Private</option>
          </select>
        </label>
        <label>Tags (separated by commas)
          <input v-model="form.tags" placeholder="fantasy, poetry">
          <small v-if="articleError?.fields?.tags">{{ articleError.fields.tags }}</small>
        </label>
        <button type="submit">Save article</button>
        <span v-if="articleMessage" class="hint">{{ articleMessage }}</span>
      </form>

      <!-- Chapters (only once the article exists) -->
      <section v-if="articleId" class="chapters">
        <h2>Chapters</h2>
        <p>
          <button
            v-for="c in chapters"
            :key="c.chapter_id"
            type="button"
            :class="{ active: selected === c.chapter_id }"
            @click="openChapter(c)"
          >{{ c.number }}. {{ c.chapter_title }}</button>
          <button type="button" @click="newChapter">+ New chapter</button>
        </p>
      </section>
      <p v-else class="hint">Save the article first, then you can add chapters.</p>

      <!-- v-show, NOT v-if: v-if would remove the div and the editor with it -->
      <section v-show="articleId && selected !== null" class="chapter-editor">
        <ErrorMessage v-if="!chapterError?.fields?.number" :error="chapterError" />
        <form @submit.prevent="saveChapter">
          <label>Number
            <input v-model.number="chapterForm.number" type="number" min="1" required>
            <small v-if="chapterError?.fields?.number">{{ chapterError.fields.number }}</small>
          </label>
          <label>Chapter title
            <input v-model="chapterForm.chapter_title" required>
            <small v-if="chapterError?.fields?.chapter_title">{{ chapterError.fields.chapter_title }}</small>
          </label>
          <div ref="editorEl"></div>
          <small v-if="chapterError?.fields?.content">{{ chapterError.fields.content }}</small>
          <p>
            <button type="submit">Save chapter</button>
            <button v-if="selected !== 'new'" type="button" @click="removeChapter">Delete chapter</button>
            <span v-if="chapterMessage" class="hint">{{ chapterMessage }}</span>
          </p>
        </form>
      </section>
    </section>
  `,
};