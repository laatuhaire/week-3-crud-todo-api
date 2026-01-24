const Joi = require('joi');

// POST validator 
const validateCreateTodo = (req, res, next) => {
    const schema = Joi.object({
        task: Joi.string().min(3).max(100).required(),
        completed: Joi.boolean().default(false)
    });

    const { error } = schema.validate(req.body);
    if (error) {
        return res.status(400).json({ error: error.details[0].message });
    }

    next();
};

// PATCH validator 
const validatePatchTodo = (req, res, next) => {
    const schema = Joi.object({
        completed: Joi.boolean().valid(false).required()
    });

    const { error } = schema.validate(req.body);
    if (error) {
        return res.status(400).json({
            error: 'PATCH only allows setting completed to false'
        });
    }

    next();
};

module.exports = {
    validateCreateTodo,
    validatePatchTodo
};
