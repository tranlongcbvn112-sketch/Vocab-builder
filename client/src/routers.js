import { createRouter, createWebHistory } from 'vue-router';

import Words from './views/Words.vue';
import Show from './views/Show.vue';
import Edit from './views/Edit.vue';
import New from './views/New.vue';
import Login from './views/Login.vue';
import Register from './views/Register.vue';
import Logout from './views/Logout.vue';
import Quiz from './views/Quiz.vue';

const routes = [
  {
    path: '/',
    redirect: '/words'
  },
  {
    path: '/words',
    name: 'Words',
    component: Words
  },
  {
    path: '/words/new',
    name: 'New',
    component: New
  },
  {
    path: '/words/show/:id',
    name: 'Show',
    component: Show
  },
  {
    path: '/words/edit/:id',
    name: 'Edit',
    component: Edit
  },
  {
    path: '/login',
    name: 'login',
    component: Login
  },
  
  {
    path: '/register',
    name: 'Register',
    component: Register 
  },
  {
    path: '/logout',
    name: 'Logout',
    component: Logout 
  },
  {
    path: '/words/quiz',
    name: 'Quiz',
    component: Quiz
  },


]

const router = createRouter({
  history: createWebHistory(),
  routes
})
router.beforeEach((to, from, next) => {

    if (to.meta.requiresAuth) {
    
        const user = localStorage.getItem('user'); 

        if (user) {
            
            next();
        } else {
            
            next({ name: 'Login' });
        }
    } else {
        
        next();
    }
});

export default router