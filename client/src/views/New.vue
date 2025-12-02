<template>
    <div class="p-6 max-w-lg mx-auto bg-white rounded-xl shadow-lg space-y-6">
        <h2 class="text-2xl font-bold text-gray-800 text-center">Add New Vocabulary</h2>
        
        
        <form class="ui form space-y-4" @submit.prevent="createWord">
            
            <!-- SELECT: Source Language -->
            <div class="field">
                <label class="block text-sm font-medium text-gray-700">Source Language</label>
                <select v-model="newVocab.sourceLang" 
                        class="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm">
                    <option disabled value="">Select Source Language</option>
                    <option v-for="(name, code) in LANGUAGES" :key="code" :value="code">{{ name }}</option>
                </select>
            </div>

            <!-- INPUT: Source Text -->
            <div class="field">
                <label class="block text-sm font-medium text-gray-700">Source Word/Phrase</label>
                <input type="text" 
                        v-model="newVocab.sourceText" 
                        placeholder="Example: knowledge" 
                        class="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm">
            </div>

            <!-- SELECT: Target Language -->
            <div class="field">
                <label class="block text-sm font-medium text-gray-700">Target Language</label>
                <select v-model="newVocab.targetLang" 
                        class="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm">
                    <option disabled value="">Select Target Language</option>
                    <option v-for="(name, code) in LANGUAGES" :key="code" :value="code">{{ name }}</option>
                </select>
            </div>

            <!-- INPUT: Target Text -->
            <div class="field">
                <label class="block text-sm font-medium text-gray-700">Target Word/Phrase</label>
                <input type="text" 
                        v-model="newVocab.targetText" 
                        placeholder="Example: knowledge" 
                        class="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm">
            </div>

            <div class="flex space-x-4 pt-4">
                <button 
                    class="flex-1 ui button primary bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 px-4 rounded-lg shadow-md transition duration-150 ease-in-out" 
                    type="submit"
                    :disabled="isSaving"
                >
                    <i v-if="isSaving" class="spinner loading icon"></i>
                    {{ isSaving ? 'Saving...' : 'Save Vocabulary' }}
                </button>
                <router-link to="/" class="flex-1 ui button bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold py-2 px-4 rounded-lg shadow-md transition duration-150 ease-in-out text-center">Cancel</router-link>
            </div>
        </form>
    </div>
</template>

<script>
import { ref, onMounted } from 'vue'; 
import { useRouter } from 'vue-router'; 
import { addVocab, getCurrentUserId } from '../helpers/api'; 
import Swal from 'sweetalert2'; 

export default {
    name: 'Create',
    setup() {
        const router = useRouter(); 
        const isSaving = ref(false); 
        const userIdDisplay = ref("Loading ID..."); 
        
        const LANGUAGES = {
            en: "English",
            de: "German",
            fr: "French",
            es: "Spanish",
            ja: "Japanese",
            ko: "Korean",
            vi: "Vietnamese"
        };
        
        const newVocab = ref({
            sourceLang: '',
            sourceText: '',
            targetLang: '',
            targetText: ''
        });
        onMounted(async () => {
            const uid = await getCurrentUserId();
            userIdDisplay.value = uid || "Could not retrieve user ID.";
        });


        const createWord = async () => {
            const vocabData = newVocab.value;
            if (!vocabData.sourceText.trim() || !vocabData.targetText.trim() || !vocabData.sourceLang || !vocabData.targetLang) {
                Swal.fire({
                    icon: 'warning',
                    title: 'Missing Information',
                    text: 'Please ensure all four fields are filled out.',
                });
                return;
            }

            isSaving.value = true;
            try {
                const docId = await addVocab(newVocab.value); 
                
                if (docId) { 
                    Swal.fire({
                        icon: 'success',
                        title: 'Success!',
                        text: 'Vocabulary added successfully!',
                        timer: 1500
                    }).then(() => {
                        Object.assign(newVocab.value, {
                            sourceLang: '',
                            sourceText: '',
                            targetLang: '',
                            targetText: ''
                        });
                        router.push('/'); 
                    });
                } else {
                    Swal.fire({
                        icon: 'error',
                        title: 'Save Failed',
                        text: 'An unknown error occurred during saving: API did not return a document ID.',
                    });
                }

            } catch (error) {
                console.error("Error creating vocabulary:", error);
                
                let errorText = 'Failed to save vocabulary.';
                if (error.message) {
                    errorText += ` Details: ${error.message}`;
                }

                Swal.fire({
                    icon: 'error',
                    title: 'Operation Failed',
                    text: errorText,
                });

            } finally {
                isSaving.value = false;
            }
        };

        return {
            newVocab,
            createWord,
            LANGUAGES,
            isSaving,
            userIdDisplay 
        };
    }
};
</script>