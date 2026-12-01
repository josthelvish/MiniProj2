const Sponsor = require('../models/sponsor.model');
const Animal = require('../models/animal.model');
const {
    validationResult
} = require('express-validator');
const SponsorMessages = require("../messages/sponsor.messages");

// Diferenças intencionais em relação aos controladores originais:
// - os erros da base de dados são devolvidos como 500, em vez de "throw" (que termina o servidor);
// - a query string não é passada diretamente ao MongoDB (só filtros conhecidos);
// - só os campos do modelo são aceites do corpo do pedido (sem "$set: req.body");
// - cada resposta é uma cópia da mensagem, em vez de alterar o objeto partilhado.

function reply(res, template, body) {
    const message = Object.assign({}, template);
    if (body !== undefined) message.body = body;
    return res.status(message.http).send(message);
}

function dbError(res, error) {
    console.error(error);
    return reply(res, SponsorMessages.error.e1);
}

const FIELDS = ["name", "type", "description", "contact", "location", "links", "sponsorship", "active"];

function pickFields(body) {
    const data = {};
    FIELDS.forEach(field => {
        if (body[field] !== undefined) data[field] = body[field];
    });
    // tipo por preencher no formulário = sem tipo
    if (data.type === "") data.type = null;
    return data;
}

exports.get = (req, res) => {
    const filter = {};
    if (req.query.active === "true" || req.query.active === "false")
        filter.active = req.query.active === "true";
    if (typeof req.query.type === "string")
        filter.type = req.query.type;

    Sponsor.find(filter).sort({ name: 1 }).exec((error, sponsors) => {
        if (error) return dbError(res, error);
        return reply(res, SponsorMessages.success.s2, sponsors);
    });
}

exports.getOne = (req, res) => {
    const errors = validationResult(req).array();
    if (errors.length > 0) return res.status(406).send(errors);

    Sponsor.findById(req.params.id, (error, sponsor) => {
        if (error) return dbError(res, error);
        if (!sponsor) return reply(res, SponsorMessages.error.e0);
        return reply(res, SponsorMessages.success.s2, sponsor);
    });
}

exports.create = (req, res) => {
    const errors = validationResult(req).array();
    if (errors.length > 0) return res.status(406).send(errors);

    new Sponsor(pickFields(req.body)).save((error, sponsor) => {
        if (error) return dbError(res, error);
        res.header("location", "/sponsors/" + sponsor._id);
        return reply(res, SponsorMessages.success.s0, sponsor);
    });
}

exports.update = (req, res) => {
    const errors = validationResult(req).array();
    if (errors.length > 0) return res.status(406).send(errors);

    Sponsor.findOneAndUpdate({
        _id: req.params.id
    }, {
        $set: pickFields(req.body)
    }, {
        new: true,
        runValidators: true
    }, (error, sponsor) => {
        if (error) return dbError(res, error);
        if (!sponsor) return reply(res, SponsorMessages.error.e0);
        return reply(res, SponsorMessages.success.s1, sponsor);
    });
}

// Apaga o patrocinador e retira o seu _id de todos os animais que patrocinava.
exports.delete = (req, res) => {
    const errors = validationResult(req).array();
    if (errors.length > 0) return res.status(406).send(errors);

    Sponsor.findOneAndDelete({ _id: req.params.id }, (error, sponsor) => {
        if (error) return dbError(res, error);
        if (!sponsor) return reply(res, SponsorMessages.error.e0);

        const id = String(sponsor._id);
        Animal.updateMany({ sponsors: id }, { $pull: { sponsors: id } }, (error, result) => {
            if (error) return dbError(res, error);
            return reply(res, SponsorMessages.success.s3, { animalsUpdated: result.nModified });
        });
    });
}

function setActive(req, res, active, template) {
    const errors = validationResult(req).array();
    if (errors.length > 0) return res.status(406).send(errors);

    Sponsor.updateOne({ _id: req.params.id }, { $set: { active } }, (error, result) => {
        if (error) return dbError(res, error);
        if (result.n <= 0) return reply(res, SponsorMessages.error.e0);
        return reply(res, template);
    });
}

exports.activate = (req, res) => setActive(req, res, true, SponsorMessages.success.s6);
exports.deactivate = (req, res) => setActive(req, res, false, SponsorMessages.success.s4);

// Animais patrocinados por um patrocinador.
exports.getAnimals = (req, res) => {
    const errors = validationResult(req).array();
    if (errors.length > 0) return res.status(406).send(errors);

    Sponsor.findById(req.params.id, (error, sponsor) => {
        if (error) return dbError(res, error);
        if (!sponsor) return reply(res, SponsorMessages.error.e0);

        Animal.find({ sponsors: String(sponsor._id) }).sort({ name: 1 }).exec((error, animals) => {
            if (error) return dbError(res, error);
            return reply(res, SponsorMessages.success.s7, animals);
        });
    });
}

// Define a lista completa de animais patrocinados (body: { animals: [_id, ...] }).
// $addToSet garante que o mesmo patrocinador nunca fica repetido num animal;
// os animais que deixaram de constar da lista perdem a associação.
exports.setAnimals = (req, res) => {
    const errors = validationResult(req).array();
    if (errors.length > 0) return res.status(406).send(errors);

    Sponsor.findById(req.params.id, (error, sponsor) => {
        if (error) return dbError(res, error);
        if (!sponsor) return reply(res, SponsorMessages.error.e0);

        const id = String(sponsor._id);
        const animalIds = Array.from(new Set(req.body.animals));

        Animal.updateMany({ _id: { $in: animalIds } }, { $addToSet: { sponsors: id } }, (error) => {
            if (error) return dbError(res, error);

            Animal.updateMany({ _id: { $nin: animalIds }, sponsors: id }, { $pull: { sponsors: id } }, (error) => {
                if (error) return dbError(res, error);

                Animal.find({ sponsors: id }).sort({ name: 1 }).exec((error, animals) => {
                    if (error) return dbError(res, error);
                    return reply(res, SponsorMessages.success.s8, animals);
                });
            });
        });
    });
}
