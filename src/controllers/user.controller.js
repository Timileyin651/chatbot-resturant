const userService = require('../services/user.service');

const createUser = async (req, res, next) => {
    try {
        const user = await userService.createUser(req.body);

        return res.status(201).json({
            success: true,
            message: 'User created successfully',
            data: user
        });

    } catch (error) {
        next(error);
    }
};

module.exports = {
    createUser
};