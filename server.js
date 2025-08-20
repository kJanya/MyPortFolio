const express = require("express");
const nodemailer = require("nodemailer");
const cors = require("cors");
require("dotenv").config();

const app = express();

app.use(express.json({ limit: '10mb' }));

// Error handling middleware for JSON parsing errors
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    console.error('JSON parsing error:', err.message);
    return res.status(400).json({ 
      code: 400, 
      msg: 'Invalid JSON format in request body' 
    });
  }
  next();
});
const allowedOrigins = (process.env.CORS_ORIGIN || "")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);
if (allowedOrigins.length > 0) {
  app.use(cors({ origin: allowedOrigins }));
} else {
  // Dev-friendly default: allow all
  app.use(cors());
}

// Health check so you can open http://localhost:5000/
app.get("/", (_req, res) => res.send("API is up. POST /api/contact"));

app.post("/api/contact", async (req, res) => {
  const { firstName, lastName, email, phone, message } = req.body;

  if (!firstName || !email || !message) {
    return res.status(400).json({ code: 400, msg: "Missing required fields." });
  }

  // Log what config we’re using (safe values only)
  console.log("[MAIL] using host=%s port=%s user=%s",
    process.env.SMTP_HOST, process.env.SMTP_PORT, process.env.SMTP_USER);

  let transporter;
  let fromAddress = process.env.SMTP_USER || undefined;
  let toAddress = process.env.CONTACT_TO || process.env.SMTP_USER || undefined;
  const hasSmtpCreds = Boolean(
    process.env.SMTP_USER && 
    process.env.SMTP_PASS && 
    process.env.SMTP_USER !== "your-email@gmail.com" && 
    process.env.SMTP_PASS !== "your-app-password"
  );
  if (hasSmtpCreds) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || "smtp.gmail.com",
      port: Number(process.env.SMTP_PORT || 465),
      secure: Number(process.env.SMTP_PORT || 465) === 465, // 465 => true, 587 => false
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS, // Gmail App Password (no spaces)
      },
    });

    // Verify SMTP before sending – prints the real reason if it fails
    try {
      await transporter.verify();
      console.log("[MAIL] SMTP verified OK");
    } catch (e) {
      console.error("[MAIL] SMTP verify error:", e);
      return res.status(500).json({ code: 500, msg: "SMTP verify failed. Check .env credentials/port." });
    }
  } else {
    // Dev fallback using Ethereal so local testing works without real SMTP creds
    try {
      const testAccount = await nodemailer.createTestAccount();
      transporter = nodemailer.createTransport({
        host: "smtp.ethereal.email",
        port: 587,
        secure: false,
        auth: {
          user: testAccount.user,
          pass: testAccount.pass,
        },
      });
      fromAddress = testAccount.user;
      toAddress = testAccount.user;
      console.log("[MAIL] Using Ethereal test account:", testAccount.user);
    } catch (e) {
      console.error("[MAIL] Failed to create Ethereal test account:", e);
      return res.status(500).json({ code: 500, msg: "Failed to initialize mail transport." });
    }
  }

  try {
    const info = await transporter.sendMail({
      from: fromAddress ? `"Portfolio Contact" <${fromAddress}>` : undefined,
      to: toAddress,
      replyTo: email,
      subject: `Message from ${firstName} ${lastName || ""}`.trim(),
      html: `
        <h3>New portfolio message</h3>
        <p><strong>Name:</strong> ${firstName} ${lastName || ""}</p>
        <p><strong>Email:</strong> ${email}</p>
        <p><strong>Phone:</strong> ${phone || "-"}</p>
        <p><strong>Message:</strong></p>
        <p>${(message || "").replace(/\n/g, "<br/>")}</p>
      `,
    });

    const previewUrl = nodemailer.getTestMessageUrl(info);
    if (previewUrl) {
      console.log("[MAIL] Preview URL:", previewUrl);
    }
    console.log("[MAIL] sent OK");
    res.status(200).json({ code: 200, msg: "Email sent successfully!" });
  } catch (err) {
    console.error("[MAIL] send error:", err);
    res.status(500).json({ code: 500, msg: "Error sending email." });
  }
});

const PORT = Number(process.env.PORT || 5000);
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
