import { createRouter, createWebHistory } from 'vue-router'
import { auth } from '../utils/auth';
import MapView from '@/view/MapView.vue';
import AlretsView from '@/view/AlertsView.vue';
import LoginView from '@/view/LoginView.vue';
import ForbiddenView from '@/view/ForbiddenView.vue';
import LogsView from '@/view/LogsView.vue';
const routes = [
  {path: '/' ,component: MapView},
  {path: '/login' ,component: LoginView},
  {path: '/forbidden' ,component: ForbiddenView},
  {path: '/turbines/:id' ,component: MapView},
  {path: '/turbines/:id/actions', component: AlretsView},
  {path: '/turbines/:id/logs', component: LogsView},
  {
    path: '/alerts',
    component: AlretsView,
    meta: {requiresAuth: true, roles: ['operator','admin']}
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to) =>{
  if(to.meta.requiresAuth){
    const roles = to.meta.roles as string[] | undefined
    if (!auth.token) {
      return { path: '/login', query: { redirect: to.fullPath } }
    }
    if (to.meta.roles && !to.meta.roles.includes(auth.role)) {
      return { path: '/forbidden' }
    }
  }
})

export default router
