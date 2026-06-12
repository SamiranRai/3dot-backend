const { catchAsync } = require("../../utils/catchAsync");
const authService = require("./auth.service");

// EXTRACT BEARER TOKEN FROM REQUEST HEADER
const extractToken = (req) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) return null;
  return header.split(" ")[1] || null;
};

// CONTROLLER: SIGN UP
exports.signup = catchAsync(async (req, res) => {
  // CALL SIGNUP SERVICE
  const result = await authService.signupService(req.body);

  // SEND RESPONSE
  res.status(201).json({
    status: "success",
    code: "SIGNUP_SUCCESS",
    message: "Account created successfully",
    data: result,
  });
});

// CONTROLLER: LOGIN
exports.login = catchAsync(async (req, res) => {
  // CALL LOGIN SERVICE
  const result = await authService.loginService(req.body);

  // SEND RESPONSE
  res.status(200).json({
    status: "success",
    code: "LOGIN_SUCCESS",
    message: "User authenticated",
    data: result,
  });
});

// CONTROLLER: LOGOUT
exports.logout = catchAsync(async (req, res) => {
  // CALL LOGOUT SERVICE (NON-FATAL IF NO TOKEN)
  const token = extractToken(req);
  if (token) await authService.logoutService(token);

  // SEND RESPONSE
  res.status(200).json({
    status: "success",
    code: "LOGOUT_SUCCESS",
    message: "Logged out successfully",
  });
});

// CONTROLLER: REFRESH TOKEN
exports.refreshToken = catchAsync(async (req, res) => {
  // CALL REFRESH TOKEN SERVICE
  const tokens = await authService.refreshTokenService(req.body.refreshToken);

  // SEND RESPONSE
  res.status(200).json({
    status: "success",
    code: "TOKEN_REFRESHED",
    message: "Token refreshed successfully",
    data: tokens,
  });
});
