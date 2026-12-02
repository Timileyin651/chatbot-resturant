const userService = require('../services/user.service');
const logger = require('../utils/logger');

const createUser = async (req, res, next) => {
    try {
        const user = await userService.createUser(req.body);
        logger.info("User created successfully",{
            user:user
        });

        return res.status(201).json({
            success: true,
            message: 'User created successfully',
            data: user
        });

    } catch (error) {
        logger.error("Failed to create user", {
            error: error.message
        });
        next(error);
    }
};

module.exports = {
    createUser
};