module.exports = (app, callback) => {
    const CONFIG = require('../config/config');
    //Connect to DB
    const mongoose = require('mongoose');
    // reconnectTries/autoReconnect foram removidas: não se aplicam ao "unified topology"
    // e geram avisos no Mongoose 5.13.
    let settings = {
        useNewUrlParser: true,
        useUnifiedTopology: true,
        useFindAndModify: false,
        // Usa createIndexes em vez do ensureIndex obsoleto (índice único de auth.username)
        useCreateIndex: true
    };
    global.mongoConnection = mongoose.createConnection(CONFIG.mongodb.uri, settings, (error) => {
        if (error) throw error;
        console.log('---Connected to DB');
        return callback();
    })

}