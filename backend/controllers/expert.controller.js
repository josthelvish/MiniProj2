const Expert = require('../models/expert.model');
const Animal = require('../models/animal.model');
const {
    validationResult
} = require('express-validator');
const ExpertMessages = require("../messages/expert.messages");

// Mesmas diferenças intencionais em relação aos controladores originais que no
// sponsor.controller.js: erros devolvidos como 500, filtros conhecidos em vez da
// query string, campos do modelo em vez de "$set: req.body" e mensagens copiadas.

function reply(res, template, body) {
    const message = Object.assign({}, template);
    if (body !== undefined) message.body = body;
    return res.status(message.http).send(message);
}

function dbError(res, error) {
    console.error(error);
    return reply(res, ExpertMessages.error.e1);
}

const FIELDS = ["name", "group", "degree", "institution", "description", "contact", "location", "links", "active"];

function pickFields(body) {
    const data = {};
    FIELDS.forEach(field => {
        if (body[field] !== undefined) data[field] = body[field];
    });
    return data;
}

exports.get = (req, res) => {
    const filter = {};
    if (req.query.active === "true" || req.query.active === "false")
        filter.active = req.query.active === "true";
    if (typeof req.query.group === "string")
        filter.group = req.query.group;

    Expert.find(filter).sort({ name: 1 }).exec((error, experts) => {
        if (error) return dbError(res, error);
        return reply(res, ExpertMessages.success.s2, experts);
    });
}

exports.getOne = (req, res) => {
    const errors = validationResult(req).array();
    if (errors.length > 0) return res.status(406).send(errors);

    Expert.findById(req.params.id, (error, expert) => {
        if (error) return dbError(res, error);
        if (!expert) return reply(res, ExpertMessages.error.e0);
        return reply(res, ExpertMessages.success.s2, expert);
    });
}

exports.create = (req, res) => {
    const errors = validationResult(req).array();
    if (errors.length > 0) return res.status(406).send(errors);

    new Expert(pickFields(req.body)).save((error, expert) => {
        if (error) return dbError(res, error);
        res.header("location", "/experts/" + expert._id);
        return reply(res, ExpertMessages.success.s0, expert);
    });
}

exports.update = (req, res) => {
    const errors = validationResult(req).array();
    if (errors.length > 0) return res.status(406).send(errors);

    Expert.findOneAndUpdate({
        _id: req.params.id
    }, {
        $set: pickFields(req.body)
    }, {
        new: true,
        runValidators: true
    }, (error, expert) => {
        if (error) return dbError(res, error);
        if (!expert) return reply(res, ExpertMessages.error.e0);
        return reply(res, ExpertMessages.success.s1, expert);
    });
}

// O especialista não é referenciado noutras coleções (a relação é calculada pelo grupo).
exports.delete = (req, res) => {
    const errors = validationResult(req).array();
    if (errors.length > 0) return res.status(406).send(errors);

    Expert.deleteOne({ _id: req.params.id }, (error, result) => {
        if (error) return dbError(res, error);
        if (result.deletedCount <= 0) return reply(res, ExpertMessages.error.e0);
        return reply(res, ExpertMessages.success.s3);
    });
}

function setActive(req, res, active, template) {
    const errors = validationResult(req).array();
    if (errors.length > 0) return res.status(406).send(errors);

    Expert.updateOne({ _id: req.params.id }, { $set: { active } }, (error, result) => {
        if (error) return dbError(res, error);
        if (result.n <= 0) return reply(res, ExpertMessages.error.e0);
        return reply(res, template);
    });
}

exports.activate = (req, res) => setActive(req, res, true, ExpertMessages.success.s6);
exports.deactivate = (req, res) => setActive(req, res, false, ExpertMessages.success.s4);

// Animais do especialista: todos os animais do mesmo grupo.
exports.getAnimals = (req, res) => {
    const errors = validationResult(req).array();
    if (errors.length > 0) return res.status(406).send(errors);

    Expert.findById(req.params.id, (error, expert) => {
        if (error) return dbError(res, error);
        if (!expert) return reply(res, ExpertMessages.error.e0);

        Animal.find({ group: expert.group }).sort({ name: 1 }).exec((error, animals) => {
            if (error) return dbError(res, error);
            return reply(res, ExpertMessages.success.s7, animals);
        });
    });
}
