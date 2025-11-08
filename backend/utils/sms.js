const twilio = require('twilio');

const client = twilio(
  process.env.TWILIO_ACCOUNT_SID,
  process.env.TWILIO_AUTH_TOKEN
);

exports.sendSMS = async (to, message) => {
  try {
    await client.messages.create({
      body: message,
      from: process.env.TWILIO_PHONE,
      to: `+91${to}` // Indian format
    });
    console.log(`✅ SMS sent to ${to}`);
  } catch (error) {
    console.error('❌ SMS Error:', error.message);
  }
};