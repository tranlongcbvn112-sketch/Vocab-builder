const vocabController = require('../controllers/vocabController');
const { protect } = require('../../middleware/authMiddleware'); 

const vocabRouter = (app) => {
    // === GROUP 1: /api/vocabs (LIST & COLLECTION ACTIONS) ===
    app.route('/api/vocabs')
        .get(protect, vocabController.viewAllVocabs) 
        .post(protect, vocabController.createVocab) 
        .delete(protect, vocabController.deleteAllVocabs)

    // === GROUP 2: /api/vocabs/:id (SINGLE ITEM ACTIONS) ===
    app.route('/api/vocabs/:id')
        .get(protect, vocabController.viewVocabById) 
        .put(protect, vocabController.updateVocabById)
        .delete(protect, vocabController.deleteVocabById)
    app.route('/api/vocabs/name/:name') 
        .get(protect, vocabController.viewVocabByName)
    app.route('/api/vocabs/sortAsc')
        .get(protect, vocabController.sortVocabsAsc)

    app.route('/api/vocabs/sortDesc')
        .get(protect, vocabController.sortVocabsDesc)
}

module.exports = vocabRouter;