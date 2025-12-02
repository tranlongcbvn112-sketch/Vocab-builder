<template>
    <div class="p-4 md:p-8 bg-white min-h-screen rounded-lg shadow-xl">
        <h1 class="text-3xl font-bold mb-6 text-gray-800 border-b pb-2">Your Vocabulary List</h1>

        <div v-if="loading" class="flex justify-center items-center h-40">
            <div class="ui active centered inline loader text-indigo-500 text-lg">
                <i class="fas fa-spinner fa-spin mr-2"></i> Loading data...
            </div>
        </div>

        <div v-else-if="error" class="ui message negative shadow-md rounded-lg my-6 p-4 border-l-4 border-red-500">
            <div class="header text-xl font-semibold text-red-700">Please login to continue</div>
        
        </div>

        <div v-else-if="words.length === 0" class="ui message warning shadow-md rounded-lg my-6 p-4">
            <div class="header text-xl font-semibold text-orange-700">No vocabulary found!</div>
            <p class="text-gray-600">Start adding your first word from the "New" tab.</p>
        </div>

        <div v-else>
            <div class="flex justify-between items-center mb-4 flex-wrap gap-2">

                
                <!-- Delete All button -->
                <button 
                    class="ui red button hover:shadow-lg transition duration-200" 
                    @click.prevent="onDeleteAll()"
                    :disabled="deletingAll"
                >
                    <i class="trash icon"></i> 
                    {{ deletingAll ? 'Deleting...' : 'Delete All' }}
                </button>
            </div>
            
            <div class="overflow-x-auto shadow-lg rounded-lg border border-gray-200">
                <table class="ui celled compact table w-full">
                    <thead class="bg-indigo-600 text-white sticky top-0">
                        <tr>
                            <th class="px-4 py-3 text-left w-12">No</th>
                            <th class="px-4 py-3 text-left w-24">ID (Partial)</th>
                            <th class="px-4 py-3 text-left min-w-[200px]">Source Word</th>
                            <th class="px-4 py-3 text-left min-w-[200px]">Target Translation</th>
                            <th class="px-4 py-3 text-center" colspan="3">Actions</th>
                        </tr>
                    </thead>

                    <tbody>
                  
                        <tr v-for="(word, index) in paginatedWords" :key="word._id" class="hover:bg-indigo-50 transition duration-150 border-t">
                            <td class="px-4 py-3 font-mono text-gray-500 align-top">{{ (currentPage - 1) * perPage + index + 1  }}</td>
                            <td class="px-4 py-3 text-xs text-gray-400 truncate max-w-[100px] align-top" :title="word._id">{{ word._id.substring(0, 8) }}...</td>

                            <td class="px-4 py-3 align-top">
                                <strong class="text-indigo-700 mr-1 block sm:inline-block">{{ getLangName(word.sourceLang) }}:</strong>
                                <span class="text-gray-800 font-semibold">{{ word.sourceText }}</span>
                            </td>

                            <td class="px-4 py-3 align-top">
                                <strong class="text-green-700 mr-1 block sm:inline-block">{{ getLangName(word.targetLang) }}:</strong>
                                <span class="text-gray-800">{{ word.targetText }}</span>
                            </td>

                            <td width="75" class="text-center p-1 align-top">
                                <router-link class="ui button green text-xs py-1 px-2 shadow-sm hover:shadow-md"
                                :to="{ name: 'Show', params: { id: word._id } }">
                                    Show
                                </router-link>
                            </td>

                            <td width="75" class="text-center p-1 align-top">
                                <router-link class="ui button yellow text-xs py-1 px-2 shadow-sm hover:shadow-md"
                                :to="{ name: 'Edit', params: { id: word._id } }">
                                    Edit
                                </router-link>
                            </td>

                            <td width="75" class="text-center p-1 align-top">
                                <button class="ui red button text-xs py-1 px-2 shadow-sm hover:shadow-md"
                                    @click.prevent="onDelete(word._id, word.sourceText, (currentPage - 1) * perPage + index + 1)">
                                    Delete
                                </button>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>

            <div class="flex justify-center items-center mt-6 p-4 bg-gray-50 rounded-lg shadow-inner border border-gray-200">
                <button 
                    class="ui button mr-4 px-6 bg-gray-300 hover:bg-gray-400 text-gray-800 font-semibold rounded-lg transition duration-150"
                    @click="goToPreviousPage"
                    :disabled="currentPage === 1">
                    ← Previous
                </button>
                
                <span class="text-lg font-bold text-indigo-700">
                    Page {{ currentPage }} / {{ totalPages }}
                </span>
                
                <button 
                    class="ui button ml-4 px-6 bg-gray-300 hover:bg-gray-400 text-gray-800 font-semibold rounded-lg transition duration-150"
                    @click="goToNextPage"
                    :disabled="currentPage === totalPages || totalPages === 0">
                    Next →
                </button>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, onMounted, computed } from "vue"; 
import { 
    deleteVocabById, 
    viewAllVocabs, 
    deleteAllVocabs,
} from "../helpers/api"; 
import Swal from "sweetalert2";

const words = ref([]);
const loading = ref(true); 
const deletingAll = ref(false); 
const error = ref(null);

// --- PAGINATION SETUP ---
const currentPage = ref(1);
const perPage = ref(10); // Number of words to display per page

// Computed properties for pagination
const totalPages = computed(() => {
    return Math.ceil(words.value.length / perPage.value);
});

const paginatedWords = computed(() => {
    const start = (currentPage.value - 1) * perPage.value;
    const end = start + perPage.value;
    return words.value.slice(start, end);
});

// Navigation functions
const goToPreviousPage = () => {
    if (currentPage.value > 1) {
        currentPage.value--;
    }
};

const goToNextPage = () => {
    if (currentPage.value < totalPages.value) {
        currentPage.value++;
    }
};
// --- END PAGINATION SETUP ---


const LANGUAGES = {
    en: "English",
    de: "German",
    fr: "French",
    es: "Spanish",
    ja: "Japanese",
    ko: "Korean",
    vi: "Vietnamese"
};

const getLangName = (code) => LANGUAGES[code] || code;

// Function to fetch data from the REST API
const fetchWords = async () => {
    loading.value = true;
    error.value = null; 
    try {
        const vocabList = await viewAllVocabs(); 
        words.value = Array.isArray(vocabList) ? vocabList : [];
        currentPage.value = 1; // Reset to page 1 after reloading data
    } catch (err) {
        console.error("Error fetching vocabs:", err);
        // Custom error message for user feedback
        const errorMessage = err.response?.data?.message || err.message || 'Failed to connect to the Server or API is unavailable.';
        error.value = errorMessage; 
        
        words.value = []; 
    } finally {
        loading.value = false;
    }
};

onMounted(() => {
    fetchWords();
});

const onDelete = async (id, sourceText, number) => {
    const result = await Swal.fire({
        title: "Are you sure?",
        text: `Delete word number ${number} (${sourceText})?`,
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#d33",
        cancelButtonColor: "#3085d6",
        confirmButtonText: "Yes, delete it!"
    });

    if (result.isConfirmed) {
        try {
            await deleteVocabById(id);
            Swal.fire('Deleted!', 'The word has been deleted.', 'success');
            await fetchWords(); 
        } catch (error) {
            console.error("Error deleting word:", error);
            Swal.fire('Error', 'Failed to delete word.', 'error');
        }
    }
};


const onDeleteAll = async () => {
    const result = await Swal.fire({
        title: "Delete ALL words?",
        text: "This operation cannot be undone!",
        icon: "error",
        showCancelButton: true,
        confirmButtonColor: "#d33",
        cancelButtonColor: "#3085d6",
        confirmButtonText: "Delete All"
    });

    if (result.isConfirmed) {
        deletingAll.value = true;
        try {
            await deleteAllVocabs();
            Swal.fire('Completed!', 'All words have been deleted.', 'success');
            await fetchWords(); 
        } catch (error) {
            console.error("Error deleting all words:", error);
            Swal.fire('Error', 'Failed to delete all words.', 'error');
        } finally {
            deletingAll.value = false;
        }
    }
};

// Client-Side Sorting
const sortWords = (direction) => {
    words.value = [...words.value].sort((a, b) => {
        const textA = (a.sourceText || '').toLowerCase();
        const textB = (b.sourceText || '').toLowerCase();
        
        if (direction === 'asc') {
            return textA.localeCompare(textB);
        } else {
            return textB.localeCompare(textA);
        }
    });
    // Reset to page 1 after sorting
    currentPage.value = 1;
}
</script>

<style scoped>
/* CSS for the spinner icon */
.fa-spinner {
    animation: spin 1s linear infinite;
}
@keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
}

/* Add basic styles for Semantic UI table */
.ui.celled.compact.table td {
    white-space: normal; 
}
.truncate {
    overflow: hidden;
    text-overflow: ellipsis;
}

/* Custom button style for pagination */
.ui.button[disabled] {
    opacity: 0.6;
    cursor: not-allowed;
    background-image: none !important;
    box-shadow: none !important;
    color: #9ca3af !important; /* light gray text */
}
</style>