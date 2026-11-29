const express = require('express');
const userRouter = express.Router();
const userController = require('../controllers/user.controller');
const validate = require('../middleware/validate')
const {user } = require('../validation/schema')

userRouter.post('/', validate(user.createUser,'body', 'index'),userController.createUser);

module.exports = userRouter;