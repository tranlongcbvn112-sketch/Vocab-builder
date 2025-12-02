<template>
    <div class="ui container centered grid py-10">
        <div class="column eight wide">
            <h1 class="ui huge dividing header text-teal-600">Vocabulary Quiz</h1>
            
            <!-- Loading and Error States -->
            <div v-if="loading" class="ui active centered inline loader text-indigo-500">Loading your vocabulary...</div>
            
            <div v-else-if="error" class="ui negative message">
                <div class="header">Error Loading Quiz</div>
                <p>We encountered an issue loading your word list. Please check your login status.</p>
            </div>
            
            <div v-else-if="!canStartQuiz" class="ui warning message">
                <div class="header">Not Enough Vocabulary</div>
                <p>You need at least {{ MIN_VOCABS_FOR_QUIZ }} vocabulary words to start the multiple-choice Quiz (currently {{ allVocabs.length }} words). Please add new words!</p>
            </div>
            
            <!-- 1. QUIZ COMPLETED SCREEN -->
            <div v-else-if="quizCompleted" class="ui segment text-center p-8 bg-green-50 rounded-lg shadow-lg">
                <h2 class="ui header text-green-700">🎉 Quiz Finished!</h2>
                <p class="text-xl text-gray-700 mt-4">Your final score is:</p>
                <p class="text-5xl font-extrabold text-green-600 my-4">{{ score }} / {{ quizQuestions.length }}</p>
                
                <div class="ui buttons mt-6">
                    <button @click="startQuiz" class="ui teal button">Play Quiz Again</button>
                    <div class="or"></div>
                    <router-link to="/words" class="ui button">View Word List</router-link>
                </div>
            </div>

            <!-- 2. ACTIVE QUIZ SCREEN -->
            <div v-else-if="isQuizActive" class="ui segment p-6 shadow-md border border-gray-100 rounded-lg">

                <div class="flex justify-between items-center mb-6 border-b pb-3">
                    <div class="text-lg font-semibold text-gray-600">
                        Question: {{ currentQuestionIndex + 1 }} / {{ quizQuestions.length }}
                    </div>
                    <div class="text-xl font-bold text-teal-600">
                        Score: {{ score }}
                    </div>
                </div>

                <div class="text-center mb-8">
                    <p class="text-lg text-gray-500 mb-2">Find the meaning in {{ currentQuestion.answerLangName }} for the word:</p>
                    <h2 class="text-4xl font-extrabold text-gray-900 bg-teal-50 p-4 rounded-md inline-block">
                        {{ currentQuestion.question }}
                    </h2>
                    <p v-if="currentQuestion.context" class="text-sm text-gray-500 italic mt-3">
                        (In context: "{{ currentQuestion.context }}")
                    </p>
                </div>
                
                <div class="space-y-4">
                    <button v-for="(option, index) in currentQuestion.options"
                            :key="index"
                            @click="checkAnswer(option)"
                            :disabled="isAnswered"
                            :class="[
                                'quiz-option',
                                !isAnswered ? 'option-default' : 
                                option === currentQuestion.correctAnswer ? 'option-correct' : 
                                option === selectedAnswer ? 'option-wrong' : 
                                'option-disabled'
                            ]">

                        <span class="option-label">
                            {{ String.fromCharCode(65 + index) }}
                        </span>

                        <span class="option-text">
                            {{ option }}
                        </span>

                    </button>
                </div>
                <div class="flex justify-between mt-6">
                    <button
                        @click="endQuiz"
                        class="ui red basic button"
                        :disabled="!canStartQuiz">
                        End Quiz
                    </button>
                    <button
                        v-if="isAnswered"
                        @click="nextQuestion"
                        class="ui teal button">
                        {{ currentQuestionIndex < quizQuestions.length - 1 ? 'Next Question →' : 'View Results →' }}
                    </button>
                </div>
            </div>

            <!-- 3. INITIAL START SCREEN (v-else: implies canStartQuiz=true, !quizCompleted, !isQuizActive) -->
            <div v-else class="ui segment text-center p-8 bg-white rounded-lg shadow-xl">
                <h2 class="ui header text-teal-700 text-3xl">Ready to test your vocabulary?</h2>
                <p class="text-lg text-gray-600 mt-4">
                    You have {{ allVocabs.length }} words available. The quiz will consist of 
                    <span class="font-bold text-teal-600">{{ quizQuestions.length }}</span> random multiple-choice questions.
                </p>
                <button @click="startQuiz" class="ui huge teal button mt-8 shadow-lg">
                    <i class="play icon"></i> Start Vocabulary Quiz
                </button>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import * as api from '@/helpers/api'; 
import Swal from 'sweetalert2';

const MAX_QUESTIONS = 10;
const MIN_VOCABS_FOR_QUIZ = 4; 

const allVocabs = ref([]);
const quizQuestions = ref([]); 
const loading = ref(true);
const error = ref(null);

const currentQuestionIndex = ref(0);
const score = ref(0);
const quizCompleted = ref(false);
const isQuizActive = ref(false); // NEW: Track if the quiz is currently being played

const isAnswered = ref(false);
const selectedAnswer = ref(null);
const isCorrect = ref(false);
const canStartQuiz = computed(() => allVocabs.value.length >= MIN_VOCABS_FOR_QUIZ);

const currentQuestion = computed(() => {
    return quizQuestions.value[currentQuestionIndex.value] || {};
});

const shuffleArray = (array) => {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}
const languageNames = {
    en: "English",
    vi: "Vietnamese",
    jp: "Japanese",
    kr: "Korean",
    Sp: "Spanish",
    gm: "German",
    fr: "French",
};

const loadVocabs = async () => {
    loading.value = true;
    error.value = null;

    try {
        const data = await api.fetchVocab();
        allVocabs.value = data;
        
        if (canStartQuiz.value) {
            generateQuiz(); 
        }

    } catch (e) {
        error.value = { message: "Could not load vocabulary. Please check your login status or Server." };
        if (e.response && e.response.status === 401) {
             Swal.fire({
                 icon: 'error',
                 title: 'Access Denied',
                 text: 'Please log in to start the Quiz.',
             });
        }
    } finally {
        loading.value = false;
    }
};

const getDistractors = (correctAnswer, targetLang) => {
    const distractors = [];

    const possibleAnswers = allVocabs.value
        .filter(v =>
            v.targetLang === targetLang &&
            v.targetText !== correctAnswer
        )
        .map(v => v.targetText);

    const shuffledAnswers = possibleAnswers.sort(() => 0.5 - Math.random());

    for (let i = 0; i < Math.min(3, shuffledAnswers.length); i++) {
        distractors.push(shuffledAnswers[i]);
    }

    return distractors;
};

const generateQuiz = () => {
    if (!canStartQuiz.value) return;

    const potentialQuestions = [];

    allVocabs.value.forEach(vocab => {
        const correctAnswer = vocab.targetText;

        const distractors = getDistractors(
            correctAnswer,
            vocab.targetLang
        );

        if (distractors.length >= 3) { 
            const options = shuffleArray([...distractors, correctAnswer]);

            potentialQuestions.push({
                question: vocab.sourceText,
                questionLang: vocab.sourceLang,
                answerLang: vocab.targetLang,
                answerLangName: languageNames[vocab.targetLang] || vocab.targetLang,
                correctAnswer: correctAnswer,
                options: options,
                context: vocab.context || null,
            });
        }
    });
    const shuffledQuestions = shuffleArray(potentialQuestions);
    quizQuestions.value = shuffledQuestions.slice(0, MAX_QUESTIONS);
};

const startQuiz = () => {
    // Reset all states and activate the quiz
    currentQuestionIndex.value = 0;
    score.value = 0;
    quizCompleted.value = false;
    isAnswered.value = false;
    selectedAnswer.value = null;
    isCorrect.value = false;
    isQuizActive.value = true; 

    // Regenerate to ensure fresh questions
    generateQuiz(); 
};


const nextQuestion = () => {
    if (currentQuestionIndex.value < quizQuestions.value.length - 1) {
        currentQuestionIndex.value++;
        isAnswered.value = false;
        selectedAnswer.value = null;
        isCorrect.value = false;
    } else {
        endQuiz(); 
    }
};
const checkAnswer = (answer) => {
    if (isAnswered.value) return; 

    isAnswered.value = true;
    selectedAnswer.value = answer;
    
    if (answer === currentQuestion.value.correctAnswer) {
        score.value++;
        isCorrect.value = true;
    } else {
        isCorrect.value = false;
    }
};

const endQuiz = () => {
    isQuizActive.value = false; 
    quizCompleted.value = true; 
};

onMounted(() => {
    loadVocabs();
});
</script>

<style scoped>
.py-10 {
    padding-top: 2.5rem;
    padding-bottom: 2.5rem;
}


.ui.segment {
    background: linear-gradient(135deg, #ecfeff, #f0fdfa);
    border-radius: 18px;
    box-shadow: 0 10px 30px rgba(0,0,0,0.08);
}


h2 {
    animation: fadeIn 0.4s ease;
}

@keyframes fadeIn {
    from {opacity: 0; transform: translateY(10px);}
    to {opacity: 1; transform: translateY(0);}
}


.quiz-option {
    width: 100%;
    display: flex;
    align-items: center;
    gap: 14px;
    padding: 14px 18px;
    border-radius: 14px;
    font-size: 17px;
    font-weight: 600;
    transition: all 0.2s ease;
    border: 2px solid transparent;
    cursor: pointer;
}

.option-label {
    width: 36px;
    height: 36px;
    border-radius: 50%;
    background: #0d9488;
    color: white;
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: 700;
    flex-shrink: 0;
}

.option-text {
    flex: 1;
    text-align: left; 
}

.option-default {
    background: white;
    border-color: #5eead4;
    color: #064e3b;
}

.option-default:hover {
    background: #ccfbf1;
    transform: scale(1.02);
}

.option-correct {
    background: #22c55e;
    color: white;
    pointer-events: none;
}

.option-wrong {
    background: #ef4444;
    color: white;
    pointer-events: none;
}

.option-disabled {
    background: #e5e7eb;
    color: #6b7280;
    pointer-events: none;
}
</style>