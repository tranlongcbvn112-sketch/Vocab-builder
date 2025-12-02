<template>
  <div class="container mx-auto p-8 text-center bg-gray-50 min-h-screen flex flex-col items-center justify-center">

    <svg class="animate-spin h-10 w-10 text-indigo-500 mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
      <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
      <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
    </svg>
    <h1 class="text-3xl font-bold text-gray-800">Đang đăng xuất khỏi hệ thống...</h1>
    <p class="text-gray-600 mt-2">Đang xóa token phiên làm việc. Trang sẽ tự động chuyển hướng.</p>
  </div>
</template>

<script setup>
import { onMounted } from 'vue';
import { useRouter } from 'vue-router';

import { logoutUser } from '../helpers/api'; 

const router = useRouter();

const performLogout = () => {
    try {
        logoutUser(); 
        
        console.log("Logout successful from API perspective (token removed).");
        router.replace({ name: 'Words' }); 

    } catch (error) {
        console.error("Logout Error:", error);
        
        router.replace({ name: 'Words' }); 
    }
};

onMounted(() => {
    performLogout();
});
</script>