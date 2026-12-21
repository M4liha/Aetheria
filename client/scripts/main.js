import { createApp } from 'vue';
import router from './router.js';
import { refreshProfile } from './session.js';

// Know who is logged in before the first screen shows
await refreshProfile(); 

createApp({
  template: `<RouterView />`,
    })
.use(router)
.mount('#app');