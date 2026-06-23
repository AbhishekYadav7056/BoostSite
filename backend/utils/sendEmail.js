import nodemailer from "nodemailer";

const sendEmail = async (email, subject, message) => {
  console.log("-----------------------------------------");
  console.log(`Sending Email to: ${email}`);
  console.log(`Subject: ${subject}`);
  console.log(`Message: \n${message}`);
  console.log("-----------------------------------------");

  try {
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: email,
      subject,
      text: message,
    });
    console.log(`SMTP: Email successfully sent to ${email}`);
  } catch (err) {
    console.error(`SMTP Warning: Failed to send email via Gmail SMTP: ${err.message}`);
    console.log("Continuing registration/process using console fallback.");
  }
};

export default sendEmail;