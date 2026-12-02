import { createRouter, createWebHashHistory } from 'vue-router'
import Home from '../views/Home.vue'
import Records from '../views/Records.vue'
import Stats from '../views/Stats.vue'
import Categories from '../views/Categories.vue'
import Settings from '../views/Settings.vue'

const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: '/', redirect: '/home' },
    { path: '/home', component: Home },
    { path: '/records', component: Records },
    { path: '/stats', component: Stats },
    { path: '/categories', component: Categories },
    { path: '/settings', component: Settings }
  ]
})

export default router
