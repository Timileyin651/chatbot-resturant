const Joi = require('joi');

const user = {
    createUser: Joi.object({
        name: Joi.string().trim().min(2).max(50).required(),
        email: Joi.string().trim().email().required(),
        phone: Joi.string().trim().pattern(/^[0-9]{11}$/).required()
    })
}

module.exports = {
    user
}