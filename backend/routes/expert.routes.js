const express = require('express');
let router = express.Router();
const ExpertController = require('../controllers/expert.controller');
const {
    body,
    param
} = require('express-validator');
const CONFIG = require("../config/config");
const AuthController = require("../controllers/auth.controller");

// Permissões: leitura para qualquer utilizador autenticado; escrita só para administradores.
const canRead = [AuthController.checkAuth];
const canWrite = [AuthController.checkAuth, AuthController.checkAdmin];

// Validação dos campos (na criação o nome e o grupo são obrigatórios).
const expertRules = (isCreate) => [
    (isCreate ? body('name') : body('name').optional()).isString().trim().isLength({ min: 1 }),
    (isCreate ? body('group') : body('group').optional()).isIn(CONFIG.animalGroups),
    body('degree').optional().isString(),
    body('institution').optional().isString(),
    body('description').optional().isString(),
    body('contact.email').optional({ checkFalsy: true }).isEmail(),
    body('contact.phone').optional().isString(),
    body('location.city').optional().isString(),
    body('location.district').optional().isString(),
    body('location.country').optional().isString(),
    body('links.photo').optional({ checkFalsy: true }).isURL(),
    body('links.website').optional({ checkFalsy: true }).isURL(),
    body('links.orcid').optional({ checkFalsy: true }).matches(/^\d{4}-\d{4}-\d{4}-\d{3}[\dX]$/),
    body('active').optional().isBoolean()
];

const idRule = [param("id").isMongoId()];

router.route('/')
    .get(canRead, ExpertController.get)
    .post(canWrite, expertRules(true), ExpertController.create);

router.route("/deactivate/:id")
    .put(canWrite, idRule, ExpertController.deactivate);

router.route("/activate/:id")
    .put(canWrite, idRule, ExpertController.activate);

// Animais do especialista (calculados pelo grupo; só consulta)
router.route("/:id/animals")
    .get(canRead, idRule, ExpertController.getAnimals);

router.route('/:id')
    .get(canRead, idRule, ExpertController.getOne)
    .put(canWrite, [...idRule, ...expertRules(false)], ExpertController.update)
    .delete(canWrite, idRule, ExpertController.delete);

module.exports = router;
