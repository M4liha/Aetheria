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