<template>
    <div class="p-6 max-w-lg mx-auto bg-white rounded-xl shadow-lg space-y-6 mt-10">
        <h1 class="text-3xl font-bold text-gray-800 text-center">Edit Vocabulary</h1>
        <div v-if="isLoading" class="text-center p-8">
            <div class="ui active centered inline loader text-indigo-500"></div>
            <p class="mt-4 text-gray-500">Loading word data...</p>
        </div>

        <form v-else class="ui form space-y-4" @submit.prevent="onSubmit">
            
            <div class="field">
                <label class="block text-sm font-medium text-gray-700">Source Language</label>
                <select v-model="word.sourceLang" 
                        class="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                        required>
                    <option v-for="(name, code) in LANGUAGES" :key="code" :value="code">{{ name }}</option>
                </select>
            </div>

            <div class="field">
                <label class="block text-sm font-medium text-gray-700">Source Text</label>
                <!-- Binding to word.sourceText -->
                <input type="text" 
                        v-model="word.sourceText" 
                        placeholder="Source Text" 
                        class="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                        required>
            </div>

            <!-- INPUT: Target Language -->
            <div class="field">
                <label class="block text-sm font-medium text-gray-700">Target Language</label>
                <!-- Binding to word.targetLang -->
                <select v-model="word.targetLang" 
                        class="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                        required>
                    <option v-for="(name, code) in LANGUAGES" :key="code" :value="code">{{ name }}</option>
                </select>
            </div>

            <!-- INPUT: Target Text -->
            <div class="field">
                <label class="block text-sm font-medium text-gray-700">Target Text</label>
                <!-- Binding to word.targetText -->
                <input type="text" 
                        v-model="word.targetText" 
                        placeholder="Target Text" 
                        class="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                        required>
            </div>

            <div class="flex space-x-4 pt-4">
                <button type="submit" class="flex-1 ui primary button bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 px-4 rounded-lg shadow-md transition duration-150 ease-in-out">
                    <i class="save icon"></i> Submit Changes
                </button>
                <router-link to="/" class="flex-1 ui button bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold py-2 px-4 rounded-lg shadow-md transition duration-150 ease-in-out text-center">
                    Cancel
                </router-link>
            </div>
        </form>

        <!-- Not Found Message -->
        <div v-if="!isLoading && !word._id" class="p-6 text-center text-red-700 bg-red-100 border border-red-300 rounded-lg shadow-md">
            <h3 class="text-xl font-semibold mb-2">Vocabulary Not Found</h3>
            <p>The requested vocabulary item could not be loaded or does not exist.</p>
        </div>
    </div>
</template>

<script>
import { ref, onMounted } from "vue";
import { useRouter, useRoute } from "vue-router";
import { viewVocabById, updateVocabById } from "../helpers/api";
import Swal from 'sweetalert2';

export default {
    name: "Edit",
    setup() {
        
        const word = ref({});
        const router = useRouter();
        const route = useRoute();
        const isLoading = ref(true); 
        const wordId = route.params.id;

        const LANGUAGES = {
            en: "English",
            de: "German",
            fr: "French",
            es: "Spanish",
            ja: "Japanese",
            ko: "Korean",
            vi: "Vietnamese"
        };
        
        const loadWord = async () => {
            isLoading.value = true;
            try {
                const result = await viewVocabById(wordId);
                
                if (result && result._id) {
                    word.value = result;
                } else {
                    Swal.fire({
                        icon: 'error',
                        title: 'Not Found',
                        text: 'The requested word was not found.',
                    });
                    router.push('/'); 
                }
            } catch (error) {
                console.error("Error fetching word for editing:", error);
                Swal.fire({
                    icon: 'error',
                    title: 'Loading Error',
                    text: 'Failed to connect to the database or fetch data.',
                });
                router.push('/');
            } finally {
                isLoading.value = false;
            }
        };

        onMounted(loadWord);

        const onSubmit = async () => {
            if (!word.value.sourceText || !word.value.targetText || !word.value.sourceLang || !word.value.targetLang) {
                Swal.fire({ icon: 'warning', title: 'Missing Data', text: 'Please fill out all fields.' });
                return;
            }
            try {
                const result = await updateVocabById(wordId, word.value);

                if (result && result.message && result.message.includes('successfully')) { 
                    Swal.fire({
                        icon: 'success', 
                        title: 'Success!',
                        text: 'Word updated successfully!',
                        timer: 1500
                    }).then(() => {
                        router.push('/'); 
                    });
                } else {
                    Swal.fire({
                        icon: 'error',
                        title: 'Update Failed',
                        text: result?.message || 'Failed to update the word on the server.',
                    });
                }
            } catch (error) {
                console.error("Update error:", error);
                Swal.fire({
                    icon: 'error',
                    title: 'Connection Error',
                    text: 'Could not connect to the API service.',
                });
            }
        };

        return {
            word,
            onSubmit,
            LANGUAGES,
            isLoading,
            route
        };
    }
};
</script>