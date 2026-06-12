const { supabase, supabaseAdmin } = require("../../config/db");
const { handleSupabaseError } = require("../../middlewares/errorHandler");
const AppError = require("../../utils/AppError");
const { logger } = require("../../utils/logger");

// SANITIZE USER — STRIP INTERNAL SUPABASE FIELDS BEFORE SENDING TO CLIENT
const sanitizeUser = (user) => ({
  id: user.id,
  email: user.email,
  fullName: user.user_metadata?.full_name || null,
  createdAt: user.created_at,
});

// SIGNUP SERVICE
exports.signupService = async (body) => {
  const { email, password, fullName } = body;

  // VALIDATE INPUT
  if (!email || !password || !fullName)
    throw AppError.badRequest("email, password, and fullName are required");
  if (password.length < 8)
    throw AppError.badRequest("Password must be at least 8 characters");

  // CREATE AUTH USER
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { full_name: fullName },
    },
  });

  // SUPABASE ERROR
  handleSupabaseError(error, "signup");

  // SAFETY NET — NO ERROR BUT NO USER
  if (!data.user)
    throw new AppError(
      "Signup failed. Please try again.",
      500,
      "SIGNUP_FAILED",
    );

  logger.info("User signed up", { userId: data.user.id });

  // RETURN USER + TOKENS
  return {
    user: sanitizeUser(data.user),
    accessToken: data.session?.access_token,
    refreshToken: data.session?.refresh_token,
  };
};

// LOGIN SERVICE
exports.loginService = async (body) => {
  const { email, password } = body;

  // VALIDATE INPUT
  if (!email || !password)
    throw AppError.badRequest("email and password are required");

  // VERIFY EMAIL + PASSWORD
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  // WRONG CREDENTIALS
  if (error) {
    if (error.message.toLowerCase().includes("invalid login"))
      throw AppError.badRequest(
        "Invalid email or password",
        "INVALID_CREDENTIALS",
      );
    handleSupabaseError(error, "login");
  }

  logger.info("User logged in", { userId: data.user.id });

  // RETURN USER + TOKENS
  return {
    user: sanitizeUser(data.user),
    accessToken: data.session.access_token,
    refreshToken: data.session.refresh_token,
  };
};

// LOGOUT SERVICE
exports.logoutService = async (accessToken) => {
  // INVALIDATE THE SESSION (NON-FATAL — TOKEN MAY ALREADY BE EXPIRED)
  // admin.* requires the service-role client, not the anon client
  const { error } = await supabaseAdmin.auth.admin.signOut(accessToken);

  if (error) logger.warn("Logout error (non-fatal)", { error: error.message });
};

// REFRESH TOKEN SERVICE
exports.refreshTokenService = async (token) => {
  // VALIDATE INPUT
  if (!token) throw AppError.badRequest("refreshToken is required");

  // EXCHANGE REFRESH TOKEN FOR A NEW ACCESS TOKEN
  const { data, error } = await supabase.auth.refreshSession({
    refresh_token: token,
  });

  if (error)
    throw AppError.unauthorized("Session expired — please log in again");

  // RETURN FRESH TOKENS
  return {
    accessToken: data.session.access_token,
    refreshToken: data.session.refresh_token,
  };
};

// VERIFY TOKEN SERVICE — USED BY protect MIDDLEWARE (RETURNS USER OR THROWS)
exports.verifyTokenService = async (accessToken) => {
  // VALIDATE TOKEN WITH SUPABASE
  const { data, error } = await supabaseAdmin.auth.getUser(accessToken);

  if (error || !data.user)
    throw AppError.unauthorized(
      "Invalid or expired token — please log in again",
    );

  // RETURN RAW SUPABASE USER
  return data.user;
};
