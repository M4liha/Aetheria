import { createRouter, createWebHashHistory } from 'vue-router';
import { isLoggedIn, isAuthor } from './session.js';
import Dashboard from './views/Dashboard.js';
import NotFound from './views/NotFound.js';
import Login from './views/Login.js';
import Register from './views/Register.js';
import Article from './views/Article.js';
import Write from './views/Write.js';
import Editor from './views/Editor.js';
import Profile from './views/Profile.js';
import Collection from './views/Collection.js';
import Writer from './views/Writer.js';

// One route per screen (add each one when its view exists)
const routes = [
  { path: '/', component: Dashboard },
  { path: '/login', component: Login },
  { path: '/register', component: Register },
  { path: '/articles/:id', component: Article, props: true },
  { path: '/write', component: Write, meta: { requiresAuth: true } },
  { path: '/write/new', component: Editor, meta: { requiresAuth: true, requiresAuthor: true } },
  { path: '/write/:id', component: Editor, props: true, meta: { requiresAuth: true, requiresAuthor: true } },
  { path: '/profile', component: Profile, meta: { requiresAuth: true } },
  { path: '/collections/:id', component: Collection, props: true },
  { path: '/writers/:id', component: Writer, props: true },
  { path: '/:pathMatch(.*)*', component: NotFound },
];

const router = createRouter({
  history: createWebHashHistory(),
  routes,
});

// Guard: protected screens need a login (and the editor needs a writer)
router.beforeEach((to) => {
  if (to.meta.requiresAuth && !isLoggedIn()) {
    return { path: '/login', query: { redirect: to.fullPath } };
  }
  if (to.meta.requiresAuthor && !isAuthor()) {
    return '/write';
  }
});

export default router;