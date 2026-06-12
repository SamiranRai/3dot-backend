const AppError = require("../utils/AppError");
const { verifyTokenService } = require("../features/auth/auth.service");
const { catchAsync } = require("../utils/catchAsync");

// PROTECT MIDDLEWARE — VERIFY JWT AND SET req.user
const protect = catchAsync(async (req, res, next) => {
  // Bearer <token>
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer "))
    throw AppError.unauthorized("No token provided — please log in");

  const token = authHeader.split(" ")[1];

  if (!token)
    throw AppError.unauthorized("No token provided — please log in");

  // VERIFY TOKEN AND EXTRACT USER
  const user = await verifyTokenService(token);

  req.user = {
    id: user.id,
    email: user.email,
    fullName: user.user_metadata?.full_name || null,
  };

  next();
});

module.exports = { protect };
