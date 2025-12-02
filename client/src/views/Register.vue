<template>
    <div class="ui container centered grid">
        <div class="column six wide">
            <h2 class="ui teal image header">
                <div class="content">
                    Sign up to your account
                </div>
            </h2>
            <form class="ui large form" @submit.prevent="onRegister">
                <div class="ui stacked segment">

                <div class="field">
                        <div class="ui left icon input">
                            <i class="user icon"></i>
                            <input type="Text" 
                                v-model="formData.username" 
                                placeholder="Username" 
                                required
                            />
                        </div>
                    </div>
                    
                    <div class="field">
                        <div class="ui left icon input">
                            <i class="mail icon"></i>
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
                                placeholder="Password (at least 6 characters)" 
                                required
                            />
                        </div>
                    </div>

                    <div class="field">
                        <div class="ui left icon input">
                            <i class="lock icon"></i>
                            <input type="password" 
                                v-model="formData.confirmPassword" 
                                placeholder="Confirm Password" 
                                required
                            />
                        </div>
                    </div>
                    
            
                    <button :class="['ui large teal submit button', { loading: isLoading }]" 
                            type="submit" 
                            :disabled="isLoading">
                        Register
                    </button>
                </div>
                <div v-if="error" class="ui error message">
                    {{ error }}
                </div>
            </form>

            <div class="ui message">
                Already have an account? <router-link to="/login">Log in now</router-link>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { registerUser } from '@/helpers/api'; 
import Swal from 'sweetalert2';

const router = useRouter();
const formData = ref({
    username: '',
    email: '',
    password: '',
    confirmPassword: ''
});
const error = ref(null);
const isLoading = ref(false);
const onRegister = async () => {
    error.value = null; 

    if (formData.value.password !== formData.value.confirmPassword) {
        error.value = 'Password and confirmation password do not match.';
        return;
    }
    if (formData.value.password.length < 6) {
        error.value = 'The password must be at least 6 characters long.';
        return;
    }

    isLoading.value = true;

    try {
        const payload = {
            email: formData.value.email,
            username: formData.value.username,
            password: formData.value.password
        };

        const response = await registerUser(payload);
    
        await Swal.fire({
            icon: 'success',
            title: response.message || 'Registration successful!',
            text: 'You can now log in.',
            showConfirmButton: false,
            timer: 2000
        });

        router.push({ name: 'login' });
        
    } catch (err) {
        const serverMessage = err.response?.data?.message;
        error.value = serverMessage || err.message || 'An unknown error occurred.'; 
        console.error("Registration error:", err);
    } finally {
        isLoading.value = false;
    }
};
</script>

<style scoped>
.container {
    margin-top: 50px;
}
.error.message {
    margin-top: 15px !important;
}
</style>