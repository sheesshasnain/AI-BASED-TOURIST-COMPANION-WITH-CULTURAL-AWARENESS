const db = require("../config/db");
const generateOTP = require("../utils/generateOTP");

exports.generateOtp = () => generateOTP();

exports.saveOtp = async (userId, otpCode) => {
  const expiresAt = new Date(Date.now() + (parseInt(process.env.OTP_EXPIRES_MINUTES, 10) || 5) * 60 * 1000);
  await db.OTP.destroy({ where: { user_id: userId } });
  return db.OTP.create({ user_id: userId, otp_code: otpCode, expires_at: expiresAt });
};

exports.validateOtp = async (userId, otpCode) => {
  const record = await db.OTP.findOne({
    where: {
      user_id: userId,
      otp_code: otpCode,
      expires_at: { [db.Sequelize.Op.gt]: new Date() },
    },
    order: [["createdAt", "DESC"]],
  });

  if (!record) return false;
  await record.destroy();
  return true;
};
