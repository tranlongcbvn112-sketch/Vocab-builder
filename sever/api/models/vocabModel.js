const mongoose = require('mongoose');
const vocabSchema = new mongoose.Schema({
    sourceLang: {
        type: String,
        required: true
    },
    sourceText: {
        type: String,
        required: true,
        minlength: 1,
        maxlength: 100
    },
    targetLang: {
        type: String,
        required: true
    },
    targetText: {
        type: String,
        required: true,
        minlength: 1,
        maxlength: 100
    },
    owner: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: "User"
    }
}, {
    timestamps: true
});

module.exports = mongoose.model("Vocab", vocabSchema);
    