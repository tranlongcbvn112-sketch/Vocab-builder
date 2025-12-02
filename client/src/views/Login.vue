<template>
    <div class="ui container centered grid">
        <div class="column six wide">
            <h2 class="ui teal image header">
                <div class="content">
                    Log in to your account
                </div>
            </h2>
            
            <form class="ui large form" @submit.prevent="onLogin">
                <div class="ui stacked segment">
                    
                    <div class="field">
                        <div class="ui left icon input">
                            <i class="user icon"></i>
                            <input type="email" 
                                v-model="formData.email" 
                                placeholder="E-mail address" 
                                required
                            />
                        </div>
                    </div>

                    <div class="field">
                        <div class="ui left icon input">
                            <i class="lock icon"></i>
                            <input type="password" 
                                v-model="formData.password" 
                                placeholder="Password" 
                                required
                            />
                        </div>
                    </div>
                    
                    <button :class="['ui large teal submit button', { loading: isLoading }]" 
                            type="submit" 
                            :disabled="isLoading">
                        Login
                    </button>
                </div>

                <!-- ĐÃ BỎ V-IF="ERROR" VÌ SWEETALERT2 SẼ XỬ LÝ LỖI -->
            </form>

            <div class="ui message">
                Don't have an account? <router-link to="/register">Register now</router-link>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { loginUser } from '@/helpers/api'; 

import Swal from 'sweetalert2';

const router = useRouter();
const formData = ref({
    email: '',
    password: ''
});
const isLoading = ref(false);

const onLogin = async () => {
    isLoading.value = true;

    try {
        
        const response = await loginUser(formData.value);
        
        if (response && response.user) {
            localStorage.setItem('user', JSON.stringify(response.user));
            
            Swal.fire({
                icon: 'success',
                title: response.message || 'Đăng nhập thành công!',
                text: `Chào mừng ${response.user.email}!`,
                showConfirmButton: false,
                timer: 1500
            });
            setTimeout(() => {
                 router.push({ name: 'Words' });
            }, 1500);
           
        } else {
             Swal.fire({
                icon: 'error',
                title: 'Lỗi không xác định',
                text: 'Đã xảy ra lỗi khi đăng nhập. Vui lòng thử lại.',
            });
        }
        
    } catch (err) {

        console.error("Login Error:", err);
        const serverMessage = err.response?.data?.message || 'Vui lòng kiểm tra lại Email và Mật khẩu.';

        Swal.fire({
            icon: 'error',
            title: 'Đăng nhập thất bại',
            text: serverMessage,
        });

    } finally {
        isLoading.value = false;
    }
};
</script>

<style scoped>
.container {
    margin-top: 50px;
}
</style>