const mongoose = require('mongoose');
const Schema = mongoose.Schema;
const CONFIG = require('../config/config');

// Especialista (EXPERT). É especialista de todos os animais do seu grupo:
// a relação é calculada (animal.group === expert.group), sem lista guardada.
const expertSchema = new Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    group: {
        type: String,
        required: true,
        enum: CONFIG.animalGroups
    },
    degree: String,
    institution: String,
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
        photo: String,
        website: String,
        orcid: String
    },
    active: {
        type: Boolean,
        default: true
    }
});

module.exports = global.mongoConnection.model(CONFIG.mongodb.collections.expert, expertSchema);
