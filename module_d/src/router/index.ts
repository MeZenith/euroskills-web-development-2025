import { createRouter, createWebHistory } from 'vue-router'
import { auth } from '../utils/auth';
import MapView from '@/view/MapView.vue';
import AlretsView from '@/view/AlretsView.vue';
import LoginView from '@/view/LoginView.vue';
import ForbiddenView from '@/view/ForbiddenView.vue';
import path from 'path';

const routes = [
  {path: '/' ,compopent: MapView},
  {path: '/turbines/:id' ,compopent: MapView},
  {
    path: '/alerts',
    compopent: AlretsView,
    meta: {requiresAuth: true, roles: ['operator','admin']}
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to) =>{
  if(toString.meta.requiresAuth){
    if (!auth.token) {
      return { path: '/login', query: { redirect: to.fullPath } }
    }
    if (to.meta.roles && !to.meta.roles.includes(auth.role)) {
      return { path: '/forbidden' }
    }
  }
})

export default router
