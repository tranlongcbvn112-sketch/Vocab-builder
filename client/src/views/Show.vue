<template>
    <div class="max-w-xl mx-auto mt-14 px-4 sm:px-6 lg:px-8">

        <h1 class="text-3xl font-bold text-gray-800 mb-10 text-center">
            View Vocabulary Detail
        </h1>

        <div v-if="isLoading" class="text-center py-10">
            <div class="ui active inline loader text-indigo-500"></div>
            <p class="text-gray-500 mt-3">Loading vocabulary...</p>
        </div>

        <div
            v-else-if="word && word._id"
            class="bg-white shadow-xl rounded-xl p-6 sm:p-10 space-y-8 border border-gray-100"
        >
            <div class="text-xs text-gray-500 border-b pb-2 mb-4">
                <strong class="font-medium">ID:</strong> {{ word._id }}
            </div>
            
            <div class="bg-indigo-50 p-4 rounded-lg border-l-4 border-indigo-500">
                <label class="block text-indigo-700 font-bold mb-2 text-xl">
                    Source ({{ LANGUAGES[word.sourceLang] || word.sourceLang }})
                </label>
                <div class="text-3xl text-gray-900 font-mono break-words">
                    {{ word.sourceText }}
                </div>
            </div>
            <div class="bg-green-50 p-4 rounded-lg border-l-4 border-green-500">
                <label class="block text-green-700 font-bold mb-2 text-xl">
                    Target ({{ LANGUAGES[word.targetLang] || word.targetLang }})
                </label>
                <div class="text-3xl text-gray-900 font-mono break-words">
                    {{ word.targetText }}
                </div>
            </div>

            <div class="flex flex-col sm:flex-row gap-4 pt-6">
                <router-link
                    :to="{ name: 'Edit', params: { id: route.params.id } }"
                    class="flex-1 text-center ui primary button bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 rounded-lg shadow-md transition duration-150 ease-in-out"
                >
                    <i class="edit icon"></i> Edit Vocabulary
                </router-link>

                <router-link
                    to="/"
                    class="flex-1 text-center ui button bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold py-3 rounded-lg shadow-md transition duration-150 ease-in-out"
                >
                    <i class="list icon"></i> Back to List
                </router-link>
            </div>
        </div>

        <div v-else class="p-6 text-center text-red-700 bg-red-100 border border-red-300 rounded-lg shadow-md">
            <h3 class="text-xl font-semibold mb-2">Vocabulary Not Found</h3>
            <p>The requested vocabulary item could not be loaded or does not exist.</p>
        </div>
    </div>
</template>

<script>
import { ref, onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import { viewVocabById } from "../helpers/api";
import Swal from "sweetalert2";

export default {
    name: "Show",
    setup() {
        const word = ref({});
        const route = useRoute();
        const router = useRouter();
        const isLoading = ref(false);

        const LANGUAGES = {
            en: "English",
            de: "German",
            fr: "French",
            es: "Spanish",
            ja: "Japanese",
            ko: "Korean",
            vi: "Vietnamese"
        };

        const fetchWord = async () => {
            isLoading.value = true;
            try {
                const result = await viewVocabById(route.params.id);
                if (result && result._id) {
                    word.value = result;
                } else {

                    Swal.fire({
                        icon: "error",
                        title: "Not Found",
                        text: "This vocabulary entry does not exist or you lack permission to view it.",
                        confirmButtonText: "Go to List"
                    }).then(() => {
                        router.push('/');
                    });
                }
            } catch (error) {
                console.error("Error loading vocabulary:", error);
                 Swal.fire({
                    icon: "error",
                    title: "Error Loading Data",
                    text: `Unable to load vocabulary. Please check your connection or permissions. Details: ${error.message}`,
                }).then(() => {
                    router.push('/');
                });
            } finally {
                isLoading.value = false;
            }
        };

        onMounted(fetchWord);

        return { 
            word, 
            route, 
            isLoading, 
            LANGUAGES 
        };
    }
};
</script>