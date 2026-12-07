const nodemailer = require("nodemailer");
const ejs = require("ejs");
const path = require("path");
const { htmlToText } = require("html-to-text");
const AppError = require("./appError");

const templatesPath = path.join(__dirname, "../../views/email");

class Email {
  constructor(user, url = "", data = {}) {
    this.user = user;
    this.to = user.email;
    this.url = url;
    this.data = data;
    this.fromName = process.env.EMAIL_FROM_NAME || "Plus-Minus";
    this.fromEmail =
      process.env.EMAIL_FROM_EMAIL ||
      process.env.RESEND_FROM_EMAIL ||
      process.env.EMAIL_USERNAME ||
      (Email.isResendConfigured() ? "onboarding@resend.dev" : "");
    if (!this.fromEmail) {
      throw new Error("EMAIL_FROM_EMAIL is not defined");
    }
    this.from = `${this.fromName} <${this.fromEmail}>`;
  }

  static isResendConfigured() {
    return Boolean(process.env.RESEND_API_KEY);
  }

  static isSmtpConfigured() {
    return Boolean(process.env.EMAIL_USERNAME && process.env.EMAIL_PASSWORD);
  }

  static isConfigured() {
    return Email.isResendConfigured() || Email.isSmtpConfigured();
  }

  async sendViaResend({ to, subject, html, text }) {
    const apiKey = process.env.RESEND_API_KEY;
    const payload = {
      from: this.from,
      to: [to],
      subject,
      html,
      text,
    };

    const fetchOptions = {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    };
    if (
      typeof AbortSignal !== "undefined" &&
      typeof AbortSignal.timeout === "function"
    ) {
      fetchOptions.signal = AbortSignal.timeout(15000);
    }

    const res = await fetch("https://api.resend.com/emails", fetchOptions);
    if (!res.ok) {
      const body = await res.text().catch(() => "");
      throw new Error(
        `Resend API error (${res.status}): ${body || res.statusText}`,
      );
    }
  }

  newTransport() {
    const host = process.env.EMAIL_HOST || "smtp.gmail.com";
    const port = Number(process.env.EMAIL_PORT) || 465;
    const transportConfig = {
      host,
      port,
      secure: port === 465,
      auth: {
        user: process.env.EMAIL_USERNAME,
        pass: process.env.EMAIL_PASSWORD,
      },
    };
    if (host.toLowerCase().includes("gmail.com")) {
      transportConfig.service = "gmail";
    }
    return nodemailer.createTransport(transportConfig);
  }

  async send(template, subject) {
    const data = {
      name: this.user.name || "",
      email: this.user.email,
      url: this.url,
      ...this.data,
    };
    const html = await ejs.renderFile(
      path.join(templatesPath, `${template}.ejs`),
      data,
    );

    if (!Email.isConfigured()) {
      if (process.env.NODE_ENV === "production") {
        throw new AppError(
          "Էլ․ փոստի ուղարկման ծառայությունը կարգավորված չէ սերվերում։",
          503,
          "EMAIL_NOT_CONFIGURED",
        );
      }
      console.log(
        `\n[EMAIL][DEV CONSOLE] To: ${this.to} | Subject: ${subject}` +
          (this.data?.code ? ` | Code: ${this.data.code}` : "") +
          (this.data?.newEmail ? ` | NewEmail: ${this.data.newEmail}` : "") +
          "\n",
      );
      return { deliveredVia: "console" };
    }

    const text = htmlToText(html);

    if (Email.isResendConfigured()) {
      await this.sendViaResend({ to: this.to, subject, html, text });
      return { deliveredVia: "resend" };
    }

    const mailOptions = {
      from: this.from,
      to: this.to,
      subject,
      html,
      text,
    };
    await this.newTransport().sendMail(mailOptions);
    return { deliveredVia: "email" };
  }

  async sendRegister() {
    return this.send("register", "Новая регистрация");
  }

  async sendPasswordReset() {
    return this.send("resetPassword", "Գաղտնաբառի վերականգնում");
  }

  async sendCheckout() {
    return this.send("checkout", "Новый заказ (checkout)");
  }

  async sendEmailChangeCode(code, expiresMinutes = 10) {
    this.data = { ...this.data, code, expiresMinutes };
    return this.send(
      "emailChangeCode",
      "Plus-Minus | Էլ․ հասցեի փոփոխության հաստատման կոդ",
    );
  }

  // Security alert (new login, password changed): details are context only.
  async sendSecurityNotice(title, message, { ip, userAgent } = {}) {
    this.data = {
      ...this.data,
      title,
      message,
      ip: ip || "-",
      device: String(userAgent || "-").slice(0, 160),
      time: new Date().toLocaleString("hy-AM", { timeZone: "Asia/Yerevan" }),
    };
    return this.send("securityNotice", `Plus-Minus | ${title}`);
  }

  async sendEmailChangedNotice(newEmail) {
    this.data = {
      ...this.data,
      newEmail,
      changedAt: new Date().toLocaleString("hy-AM"),
    };
    return this.send(
      "emailChangedNotice",
      "Plus-Minus | Ադմինի էլ․ հասցեն փոխվել է",
    );
  }
}

module.exports = Email;
