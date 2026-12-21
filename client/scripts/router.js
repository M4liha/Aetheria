import { createRouter, createWebHashHistory } from 'vue-router';
import { isLoggedIn, isAuthor } from './session.js';
import HomeView from './views/HomeView.js';
import NotFoundView from './views/NotFoundView.js';

// One route per screen (add each one when its view exists)
const routes = [
  { path: '/', component: HomeView },
  { path: '/:pathMatch(.*)*', component: NotFoundView },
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