import { createPinia } from 'pinia';
import { createApp } from 'vue';
import App from './ui/App.vue';
import './style.css';

createApp(App).use(createPinia()).mount('#app');
