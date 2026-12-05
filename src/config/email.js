const nodemailer = require("nodemailer");

const EMAIL_CONFIGURATION_KEYS = [
    "SMTP_HOST",
    "SMTP_PORT",
    "SMTP_USER",
    "SMTP_PASS",
    "EMAIL_FROM",
];

function getMissingEmailConfiguration() {
    return EMAIL_CONFIGURATION_KEYS.filter((key) => !process.env[key]);
}

function getFrontendUrl() {
    if (process.env.NODE_ENV === "production" && !process.env.FRONTEND_URL) {
        throw new Error("FRONTEND_URL is required in production.");
    }
    const configuredUrl = process.env.FRONTEND_URL || "http://localhost:3000";
    const parsedUrl = new URL(configuredUrl);
    if (parsedUrl.protocol !== "http:" && parsedUrl.protocol !== "https:") {
        throw new Error("FRONTEND_URL must use HTTP or HTTPS.");
    }
    return parsedUrl.origin;
}

function warnIfEmailNotConfigured() {
    const missing = getMissingEmailConfiguration();
    if (missing.length && process.env.NODE_ENV !== "production") {
        console.warn(
            `Password reset email is not configured; missing ${missing.join(", ")}. ` +
                "Reset links will be printed to the server console in development."
        );
    }
}

async function sendPasswordResetEmail(email, rawToken) {
    const resetUrl = new URL("/reset-password", getFrontendUrl());
    resetUrl.searchParams.set("token", rawToken);

    const missing = getMissingEmailConfiguration();
    if (missing.length) {
        if (process.env.NODE_ENV === "production") {
            throw new Error(
                `Password reset email is not configured; missing ${missing.join(", ")}.`
            );
        }
        console.warn("Password reset link (development fallback):", resetUrl.toString());
        return;
    }

    const port = Number(process.env.SMTP_PORT);
    if (!Number.isInteger(port) || port < 1 || port > 65535) {
        throw new Error("SMTP_PORT must be a valid port number.");
    }

    const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port,
        secure: port === 465,
        auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS,
        },
    });

    await transporter.sendMail({
        from: process.env.EMAIL_FROM,
        to: email,
        subject: "Reset your ExitPrep password",
        text:
            "We received a request to reset your ExitPrep password. " +
            `Use this link within one hour: ${resetUrl.toString()}`,
        html: `<p>We received a request to reset your ExitPrep password.</p>
            <p><a href="${resetUrl.toString()}">Reset your password</a></p>
            <p>This link expires in one hour. If you did not request a reset, you can ignore this email.</p>`,
    });
}

module.exports = { sendPasswordResetEmail, warnIfEmailNotConfigured };
