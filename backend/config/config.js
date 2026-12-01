// Carrega variáveis de ambiente a partir de ".env" (se existir), sem dependências extra.
// process.loadEnvFile existe a partir do Node 20.12; em versões anteriores usam-se os valores por omissão.
const path = require("path");
if (typeof process.loadEnvFile === "function") {
    try {
        process.loadEnvFile(path.join(__dirname, "..", ".env"));
    } catch (error) {
        // Sem ficheiro .env: usam-se os valores por omissão definidos abaixo.
    }
}

module.exports = {
    mongodb: {
        uri: process.env.MONGODB_URI || 'mongodb://localhost:27017/test',
        collections: {
            animal: 'animals',
            question: 'questions',
            quiz: 'quizzes',
            user: 'users',
            user_levels: "user_levels",
            sponsor: "sponsors",
            expert: "experts"
        }
    },
    // Grupos de animais (valores do campo "group" dos animais e dos especialistas)
    animalGroups: ["anfibio", "ave", "mamifero", "peixe", "reptil"],
    sponsorTypes: ["empresa", "ong", "particular"],
    auth: {
        expiration_time: 15000,
        issuer: "FCA"
    },
    sanitize: {
        alphabet: "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyzŠŒŽšœžŸ¥µÀÁÂÃÄÅÆÇÈÉÊËẼÌÍÎÏĨÐÑÒÓÔÕÖØÙÚÛÜÝßàáâãäåæçèéêëẽìíîïĩðñòóôõöøùúûüýÿ\\ ",
        numerical: "0123456789"
    },
    email: {
        service: process.env.EMAIL_SERVICE || "Gmail",
        auth: {
            user: process.env.EMAIL_USER || "",
            pass: process.env.EMAIL_PASS || ""
        }
    }
}