// makes cartCount and flash messages available to every EJS view
module.exports = (req, res, next) => {
  const cart = req.session.cart || [];
  res.locals.cartCount = cart.reduce((sum, item) => sum + item.qty, 0);
  res.locals.flash = {
    success: req.flash("success"),
    error: req.flash("error")
  };
  next();
};