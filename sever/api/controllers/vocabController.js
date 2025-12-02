const vocabModel = require('../models/vocabModel')

const viewAllVocabs = async (req, res) => {
    try {
        const userId = req.userId;

        if (!userId) {
            return res.status(401).json({ message: 'User ID not found. Please log in again.' });
        }

        const vocabs = await vocabModel
            .find({ owner: userId })
            .sort({ createdAt: -1 });

        res.status(200).json(vocabs);
    } catch (err) {
        console.error("Error viewing all vocabs:", err);
        res.status(500).json({ message: 'Internal server error.' });
    }
};

const createVocab = async (req, res) => {
    try {
        const userId = req.userId;

        if (!userId) {
            console.error("AUTH ERROR: userId missing in req");
            return res.status(401).json({ message: 'Authentication error: User ID not found.' });
        }

        const vocabData = {
            sourceLang: req.body.sourceLang,
            sourceText: req.body.sourceText,
            targetLang: req.body.targetLang,
            targetText: req.body.targetText,
            owner: userId
        };

        const vocab = await vocabModel.create(vocabData);
        res.status(201).json(vocab);

    } catch (err) {
        console.error("Error creating vocab:", err);

        if (err.name === 'ValidationError') {
            return res.status(400).json({
                message: "Invalid data.",
                error: err.message
            });
        }

        res.status(500).json({ message: 'Server error when creating vocabulary.' });
    }
};


const deleteAllVocabs = async (req, res) => {
    try {
        const userId = req.userId;

        if (!userId) {
            return res.status(401).json({ message: 'No User ID found.' });
        }

        await vocabModel.deleteMany({ owner: userId });

        res.json({ message: 'All vocabs deleted successfully' });
    } catch (err) {
        console.error("Error deleting all vocabs:", err);
        res.status(500).json({ message: 'Internal server error.' });
    }
};

const viewVocabById = async (req, res) => {
    try {
        const id = req.params.id;
        const userId = req.userId;

        const vocab = await vocabModel.findOne({
            _id: id,
            owner: userId  
        });

        if (!vocab) {
            return res.status(404).json({ message: 'Vocabulary not found.' });
        }

        res.status(200).json(vocab);
    } catch (err) {
        console.error("Error viewing vocab by ID:", err);
        res.status(500).json({ message: 'Internal server error.' });
    }
};

const updateVocabById = async (req, res) => {
    try {
        const id = req.params.id;
        const userId = req.userId;
        const updatedData = req.body;

        const result = await vocabModel.findOneAndUpdate(
            { _id: id, owner: userId }, 
            updatedData,
            { new: true }
        );

        if (!result) {
            return res.status(404).json({
                message: 'Vocabulary not found or unauthorized to edit.'
            });
        }

        res.json({ message: 'Vocab updated successfully', vocab: result });

    } catch (err) {
        console.error("Error updating vocab:", err);
        res.status(400).json({ error: "Update failed", details: err.message });
    }
};

const deleteVocabById = async (req, res) => {
    try {
        const id = req.params.id;
        const userId = req.userId;

        const result = await vocabModel.findOneAndDelete({
            _id: id,
            owner: userId  
        });

        if (!result) {
            return res.status(404).json({
                message: 'Vocabulary not found or unauthorized to delete.'
            });
        }

        res.json({ message: 'Vocab deleted successfully' });

    } catch (err) {
        console.error("Error deleting vocab:", err);
        res.status(500).json({ message: 'Internal server error.' });
    }
};

const viewVocabByName = async (req, res) => {
    try {
        const name = req.params.name;
        const userId = req.userId;

        const vocab = await vocabModel.findOne({
            sourceText: name,
            owner: userId  
        });

        res.status(200).json(vocab);
    } catch (err) {
        console.error("Error searching vocab by name:", err);
        res.status(500).json({ message: 'Internal server error.' });
    }
};

const sortVocabsAsc = async (req, res) => {
    try {
        const userId = req.userId;

        const vocabs = await vocabModel
            .find({ owner: userId })  
            .sort({ sourceText: 1 });

        res.status(200).json(vocabs);
    } catch (err) {
        console.error("Error sorting vocabs ascending:", err);
        res.status(500).json({ message: 'Internal server error.' });
    }
};

const sortVocabsDesc = async (req, res) => {
    try {
        const userId = req.userId;

        const vocabs = await vocabModel
            .find({ owner: userId })  
            .sort({ sourceText: -1 });

        res.status(200).json(vocabs);
    } catch (err) {
        console.error("Error sorting vocabs descending:", err);
        res.status(500).json({ message: 'Internal server error.' });
    }
};

module.exports = {
    viewAllVocabs,
    createVocab,
    deleteAllVocabs,
    viewVocabById,
    updateVocabById,
    deleteVocabById,
    viewVocabByName,
    sortVocabsAsc,
    sortVocabsDesc
};