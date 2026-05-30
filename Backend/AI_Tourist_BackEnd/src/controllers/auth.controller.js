const Joi = require("joi");
const bcrypt = require("bcryptjs");
const db = require("../config/db");
const otpService = require("../services/otp.service");
const emailService = require("../services/email.service");
const jwtToken = require("../utils/jwtToken");

const registerSchema = Joi.object({
  name: Joi.string().min(2).required(),

  email: Joi.string().email().required(),

  password: Joi.string()
    .pattern(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/
    )
    .required()
    .messages({
      "string.pattern.base":
        "Password must contain uppercase, lowercase, number and special character and be at least 8 characters long",
    }),
});

const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required(),
});

const forgotSchema = Joi.object({
  email: Joi.string().email().required(),
});
const resendSchema = Joi.object({
  email: Joi.string().email().required(),
});
const resetSchema = Joi.object({
  email: Joi.string().email().required(),
  otp_code: Joi.string().length(6).required(),
  password: Joi.string().min(6).required(),
});

exports.register = async (req, res, next) => {
  try {
    const { error, value } = registerSchema.validate(req.body);
    if (error) return res.status(400).json({ error: error.message });

    const existing = await db.User.findOne({ where: { email: value.email } });
    if (existing) return res.status(409).json({ error: "Email already registered." });

    const password_hash = await bcrypt.hash(value.password, 12);
    const user = await db.User.create({
      name: value.name,
      email: value.email,
      password_hash,
      is_verified: true,
      role: "user",
    });

    res.status(201).json({ message: "User registered successfully." });
  } catch (err) {
    next(err);
  }
};

exports.login = async (req, res, next) => {
  try {
    const { error, value } = loginSchema.validate(req.body);
    if (error) return res.status(400).json({ error: error.message });

    const user = await db.User.findOne({ where: { email: value.email } });
    if (!user) return res.status(404).json({ error: "Invalid credentials." });

    if (user.blocked) {
      return res.status(403).json({ error: "User account is blocked." });
    }

    const validPassword = await bcrypt.compare(value.password, user.password_hash);
    if (!validPassword) return res.status(401).json({ error: "Invalid credentials." });

    const token = jwtToken.createToken({ id: user.id, email: user.email, role: user.role });

    res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role, blocked: user.blocked } });
  } catch (err) {
    next(err);
  }
};

exports.forgotPassword = async (req, res, next) => {
  try {
    const { error, value } = forgotSchema.validate(req.body);
    if (error) return res.status(400).json({ error: error.message });

    const user = await db.User.findOne({ where: { email: value.email } });
    if (!user) return res.status(404).json({ error: "User not found." });

    const otp = otpService.generateOtp();
    await otpService.saveOtp(user.id, otp);
    await emailService.sendEmail(
      user.email,
      "Password Reset OTP",
      `Your password reset code is ${otp}. It expires in ${process.env.OTP_EXPIRES_MINUTES || 5} minutes.`
    );

    res.json({ message: "Password reset OTP sent to email." });
  } catch (err) {
    next(err);
  }
};

exports.resendOtp = async (req, res, next) => {
  try {
    const { error, value } = resendSchema.validate(req.body);
    if (error) return res.status(400).json({ error: error.message });

    const user = await db.User.findOne({ where: { email: value.email } });
    if (!user) return res.status(404).json({ error: "User not found." });

    const otp = otpService.generateOtp();
    await otpService.saveOtp(user.id, otp);
    await emailService.sendEmail(
      user.email,
      "Password Reset OTP",
      `Your new password reset code is ${otp}. It expires in ${process.env.OTP_EXPIRES_MINUTES || 5} minutes.`
    );

    res.json({ message: "Password reset OTP resent successfully." });
  } catch (err) {
    next(err);
  }
};

exports.resetPassword = async (req, res, next) => {
  try {
    const { error, value } = resetSchema.validate(req.body);
    if (error) return res.status(400).json({ error: error.message });

    const user = await db.User.findOne({ where: { email: value.email } });
    if (!user) return res.status(404).json({ error: "User not found." });

    const valid = await otpService.validateOtp(user.id, value.otp_code);
    if (!valid) return res.status(400).json({ error: "OTP is invalid or expired." });

    user.password_hash = await bcrypt.hash(value.password, 12);
    await user.save();

    res.json({ message: "Password reset successfully." });
  } catch (err) {
    next(err);
  }
};
