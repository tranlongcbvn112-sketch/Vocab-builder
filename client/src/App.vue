<template>
  <div class="ui inverted segment navbar">
    <div class="ui container">
      <div class="ui large secondary inverted pointing menu">

        <router-link to="/words" class="item" active-class="active">
          <i class="list icon"></i> words
        </router-link>
        <router-link to="/words/new" class="item">
            <i class="plus icon"></i>New
        </router-link>
        <router-link to="/words/quiz" class="item">
            <i class="tasks icon"></i>Quiz
        </router-link>
        
        
        <div class="right menu">
          
          <template v-if="!user">
            <router-link to="/login" class="item" active-class="active">
              <i class="sign in alternate icon"></i> Login
            </router-link>
            <router-link to="/register" class="item" active-class="active">
              <i class="user plus icon"></i> Register
            </router-link>
          </template>

          <template v-else>
            <div class="item">
              Hello, <b>{{ user.username || 'User' }}</b>
            </div>
            <button @click="handleLogout" class="ui button inverted item">
              <i class="sign out alternate icon"></i> Logout
            </button>
          </template>
        </div>

      </div>
    </div>
  </div>

  <div class="ui container">
    <router-view />
  </div>
</template>

<script setup>
import { ref, watch, computed, onMounted, onUnmounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { logoutUser } from './helpers/api'; 

const router = useRouter();
const route = useRoute();
const user = ref(null);

const getUserFromStorage = () => {
    const userString = localStorage.getItem('user');
    if (userString) {
        try {
            user.value = JSON.parse(userString);
        } catch (e) {
            console.error("Lỗi đọc user từ localStorage:", e);
            user.value = null;
        }
    } else {
        user.value = null;
    }
};

const handleLogout = () => {
    logoutUser(); 
    localStorage.removeItem('user'); 
    
    user.value = null;
    
    router.push({ name: 'login' }); 
};

const handleStorageChange = (event) => {
    if (event.key === 'user' || event.key === 'token') {
        getUserFromStorage();
    }
};

onMounted(() => {
    getUserFromStorage();

    window.addEventListener('storage', handleStorageChange);
});

onUnmounted(() => {
    window.removeEventListener('storage', handleStorageChange);
});

watch(() => route.path, () => {
    getUserFromStorage();
});

</script>

<style>
.ui.button.inverted.item {
    background: transparent !important;
    box-shadow: none !important;
    border: none !important;
    color: white !important;
    margin-left: 0.5rem; 
}
.ui.button.inverted.item:hover {
    background-color: rgba(255, 255, 255, 0.1) !important;
}
</style>