import express from "express";
import cors from "cors";
import nodemailer from "nodemailer";
import dotenv from "dotenv";

dotenv.config();

const app = express();

// CORS: allow specific origins if set, otherwise allow all (dev-friendly)
const allowedOrigins = (process.env.CORS_ORIGIN || "")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);
if (allowedOrigins.length > 0) {
  app.use(cors({ origin: allowedOrigins }));
} else {
  app.use(cors());
}

app.use(express.json());

// Mail transport is created per-request so we can use Ethereal fallback if no creds are provided

// Health check
app.get("/", (_req, res) => res.send("API is up. POST /api/contact"));

app.post("/api/contact", async (req, res) => {
  try {
    const { firstName, lastName, email, phone, message } = req.body;

    // Basic validation
    if (!firstName || !email || !message) {
      return res.status(400).json({ code: 400, msg: "Missing required fields" });
    }

    let transporter;
    let fromAddress = process.env.SMTP_USER || undefined;
    let toAddress = process.env.CONTACT_TO || process.env.SMTP_USER || undefined;
    const hasSmtpCreds = Boolean(process.env.SMTP_USER && process.env.SMTP_PASS);

    if (hasSmtpCreds) {
      transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST || "smtp.gmail.com",
        port: Number(process.env.SMTP_PORT || 465),
        secure: Number(process.env.SMTP_PORT || 465) === 465,
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        },
      });
      try {
        await transporter.verify();
        console.log("[MAIL] SMTP verified OK");
      } catch (e) {
        console.error("[MAIL] SMTP verify error:", e);
        return res.status(500).json({ code: 500, msg: "SMTP verify failed. Check .env credentials/port." });
      }
    } else {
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

    const info = await transporter.sendMail({
      from: fromAddress ? `"Portfolio Contact" <${fromAddress}>` : undefined,
      to: toAddress,
      replyTo: email,
      subject: `New message from ${firstName} ${lastName || ""}`.trim(),
      html: `
        <h3>New message from your portfolio</h3>
        <p><strong>From:</strong> ${firstName} ${lastName || ""}</p>
        <p><strong>Email:</strong> ${email}</p>
        <p><strong>Phone:</strong> ${phone || "-"}</p>
        <p><strong>Message:</strong><br/>${(message || "").replace(/\n/g, "<br/>")}</p>
      `,
    });

    const previewUrl = nodemailer.getTestMessageUrl(info);
    if (previewUrl) {
      console.log("[MAIL] Preview URL:", previewUrl);
    }
    return res.json({ code: 200, msg: "Email sent" });
  } catch (err) {
    console.error("Email error:", err);
    return res.status(500).json({ code: 500, msg: "Failed to send email" });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Contact server running on http://localhost:${PORT}`));
