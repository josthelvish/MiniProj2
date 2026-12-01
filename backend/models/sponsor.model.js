const mongoose = require('mongoose');
const Schema = mongoose.Schema;
const CONFIG = require('../config/config');

// Patrocinador (SPONSOR). A relação com os animais é guardada no animal
// (animal.sponsors: lista de _id de patrocinadores), tal como quiz.questions.
const sponsorSchema = new Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    type: {
        type: String,
        enum: CONFIG.sponsorTypes
    },
    description: String,
    contact: {
        email: String,
        phone: String
    },
    location: {
        city: String,
        district: String,
        country: String
    },
    links: {
        logo: String,
        website: String
    },
    sponsorship: {
        start_date: Date,
        end_date: Date,
        amount: Number
    },
    active: {
        type: Boolean,
        default: true
    }
});

module.exports = global.mongoConnection.model(CONFIG.mongodb.collections.sponsor, sponsorSchema);
