import { createApp } from 'vue';
import router from './router.js';
import { refreshProfile } from './session.js';
import AppHeader from './components/AppHeader.js';
import AppFooter from './components/AppFooter.js';
import './theme.js';
import PopupList from './components/PopupList.js';

// Know who is logged in before the first screen shows
await refreshProfile(); 

createApp({
  components: { AppHeader, AppFooter, PopupList },
  template: `
    <AppHeader />
    <main><RouterView /></main>
    <AppFooter />
    <PopupList />
  `,
})
  .use(router)
  .mount('#app');

// Side panels: stop 20px above the footer instead of going under it
function placePanels() {
  const footer = document.querySelector('.site-footer');
  if (!footer) return;
  // How many pixels of the footer are visible at the bottom of the window
  const visible = window.innerHeight - footer.getBoundingClientRect().top;
  document.documentElement.style.setProperty('--panel-shift', Math.max(0, visible) + 'px');
}
window.addEventListener('scroll', placePanels, { passive: true });
window.addEventListener('resize', placePanels);
// Recalculate whenever the page content changes height (new page, data loaded…)
new ResizeObserver(placePanels).observe(document.querySelector('main'));
placePanels();