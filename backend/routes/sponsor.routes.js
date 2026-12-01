const express = require('express');
let router = express.Router();
const SponsorController = require('../controllers/sponsor.controller');
const {
    body,
    param
} = require('express-validator');
const CONFIG = require("../config/config");
const AuthController = require("../controllers/auth.controller");

// Permissões: leitura para qualquer utilizador autenticado; escrita só para administradores.
const canRead = [AuthController.checkAuth];
const canWrite = [AuthController.checkAuth, AuthController.checkAdmin];

// Validação dos campos (na criação o nome é obrigatório). Os textos livres não passam
// pela lista de caracteres permitidos do projeto original, que remove a pontuação.
const sponsorRules = (isCreate) => [
    (isCreate ? body('name') : body('name').optional()).isString().trim().isLength({ min: 1 }),
    body('type').optional({ checkFalsy: true }).isIn(CONFIG.sponsorTypes),
    body('description').optional().isString(),
    body('contact.email').optional({ checkFalsy: true }).isEmail(),
    body('contact.phone').optional().isString(),
    body('location.city').optional().isString(),
    body('location.district').optional().isString(),
    body('location.country').optional().isString(),
    body('links.logo').optional({ checkFalsy: true }).isURL(),
    body('links.website').optional({ checkFalsy: true }).isURL(),
    body('sponsorship.start_date').optional({ checkFalsy: true }).isISO8601(),
    body('sponsorship.end_date').optional({ checkFalsy: true }).isISO8601()
        .custom((end, { req }) => {
            const start = req.body.sponsorship && req.body.sponsorship.start_date;
            if (start && new Date(end) < new Date(start))
                throw new Error("A data de fim não pode ser anterior à data de início");
            return true;
        }),
    body('sponsorship.amount').optional({ checkFalsy: true }).isFloat({ min: 0 }),
    body('active').optional().isBoolean()
];

const idRule = [param("id").isMongoId()];

router.route('/')
    .get(canRead, SponsorController.get)
    .post(canWrite, sponsorRules(true), SponsorController.create);

router.route("/deactivate/:id")
    .put(canWrite, idRule, SponsorController.deactivate);

router.route("/activate/:id")
    .put(canWrite, idRule, SponsorController.activate);

// Animais patrocinados: consultar e definir a lista completa
router.route("/:id/animals")
    .get(canRead, idRule, SponsorController.getAnimals)
    .put(canWrite, [...idRule, body('animals').isArray(), body('animals.*').isMongoId()], SponsorController.setAnimals);

router.route('/:id')
    .get(canRead, idRule, SponsorController.getOne)
    .put(canWrite, [...idRule, ...sponsorRules(false)], SponsorController.update)
    .delete(canWrite, idRule, SponsorController.delete);

module.exports = router;
