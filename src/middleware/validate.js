function validate(schema, property = "body", view = null) {
  return (req, res, next) => {
    const { error, value } = schema.validate(req[property], {
      abortEarly: false,
      stripUnknown: true,
    });

    if (error) {
      const message = error.details.map((d) => d.message).join(", ");

      if (view) {
        return res.status(422).render(view, {
          errors: message,
        });
      }
      return res.status(422).json({
        success: false,
        message,
      });
    }

    req[property] = value;
    next();
  };
}

module.exports = validate;
