"use strict";
const { jobQueue } = require("./queue");
const Email = require("./Email");
const { escape } = require("html-escaper");
const { decryptPii, encryptPii } = require("../lib/piiCrypto");
const DB = require("../models");

const CONFIG_CACHE_TTL_MS = 15_000;
let cachedConfig = null;
let cachedConfigAt = 0;

function invalidateNotificationConfigCache() {
  cachedConfig = null;
  cachedConfigAt = 0;
}

function safeDecrypt(value) {
  if (!value || typeof value !== "string") return "";
  try {
    return decryptPii(value);
  } catch {
    return "";
  }
}

function normalizeBaseUrl(raw) {
  if (typeof raw !== "string") return "";
  const trimmed = raw.trim().replace(/\/+$/, "");
  if (!trimmed) return "";
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return "";
    return `${parsed.origin}${parsed.pathname.replace(/\/+$/, "")}`;
  } catch {
    return "";
  }
}

function defaultNotificationConfig() {
  return {
    adminBaseUrl: normalizeBaseUrl(process.env.FRONTEND_URL || process.env.CLIENT_URL || ""),
    telegram: {
      enabled: Boolean(process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID),
      botToken: process.env.TELEGRAM_BOT_TOKEN || "",
      chatId: process.env.TELEGRAM_CHAT_ID || "",
    },
    whatsapp: {
      enabled: false,
      provider: "callmebot", // "callmebot" | "meta"
      callmebotPhone: "",
      callmebotApiKey: "",
      phoneNumberId: "",
      accessToken: "",
      recipientPhone: "",
    },
  };
}

function parseStoredConfig(rawText) {
  const defaults = defaultNotificationConfig();
  if (!rawText || typeof rawText !== "string") return defaults;
  try {
    const parsed = JSON.parse(rawText);
    const tg = parsed?.telegram || {};
    const wa = parsed?.whatsapp || {};

    const storedBotToken = safeDecrypt(tg.botToken);
    const storedChatId = typeof tg.chatId === "string" ? tg.chatId.trim() : "";

    return {
      adminBaseUrl: normalizeBaseUrl(parsed?.adminBaseUrl) || defaults.adminBaseUrl,
      telegram: {
        enabled:
          typeof tg.enabled === "boolean"
            ? tg.enabled
            : Boolean(storedBotToken && storedChatId),
        botToken: storedBotToken || defaults.telegram.botToken,
        chatId: storedChatId || defaults.telegram.chatId,
      },
      whatsapp: {
        enabled: Boolean(wa.enabled),
        provider: wa.provider === "meta" ? "meta" : "callmebot",
        callmebotPhone: typeof wa.callmebotPhone === "string" ? wa.callmebotPhone.trim() : "",
        callmebotApiKey: safeDecrypt(wa.callmebotApiKey),
        phoneNumberId: typeof wa.phoneNumberId === "string" ? wa.phoneNumberId.trim() : "",
        accessToken: safeDecrypt(wa.accessToken),
        recipientPhone: typeof wa.recipientPhone === "string" ? wa.recipientPhone.trim() : "",
      },
    };
  } catch {
    return defaults;
  }
}

function serializeConfigForStorage(config) {
  return JSON.stringify({
    adminBaseUrl: normalizeBaseUrl(config.adminBaseUrl),
    telegram: {
      enabled: Boolean(config.telegram?.enabled),
      botToken: config.telegram?.botToken ? encryptPii(config.telegram.botToken.trim()) : "",
      chatId: (config.telegram?.chatId || "").trim(),
    },
    whatsapp: {
      enabled: Boolean(config.whatsapp?.enabled),
      provider: config.whatsapp?.provider === "meta" ? "meta" : "callmebot",
      callmebotPhone: (config.whatsapp?.callmebotPhone || "").trim(),
      callmebotApiKey: config.whatsapp?.callmebotApiKey
        ? encryptPii(config.whatsapp.callmebotApiKey.trim())
        : "",
      phoneNumberId: (config.whatsapp?.phoneNumberId || "").trim(),
      accessToken: config.whatsapp?.accessToken
        ? encryptPii(config.whatsapp.accessToken.trim())
        : "",
      recipientPhone: (config.whatsapp?.recipientPhone || "").trim(),
    },
  });
}

function maskSecret(secret) {
  if (!secret || typeof secret !== "string") return "";
  const trimmed = secret.trim();
  if (trimmed.length <= 6) return "••••••";
  return `${trimmed.slice(0, 3)}••••${trimmed.slice(-3)}`;
}

function toPublicAdminConfig(config) {
  return {
    adminBaseUrl: config.adminBaseUrl || "",
    telegram: {
      enabled: Boolean(config.telegram.enabled),
      botTokenConfigured: Boolean(config.telegram.botToken),
      botTokenMask: maskSecret(config.telegram.botToken),
      chatId: config.telegram.chatId || "",
    },
    whatsapp: {
      enabled: Boolean(config.whatsapp.enabled),
      provider: config.whatsapp.provider === "meta" ? "meta" : "callmebot",
      callmebotPhone: config.whatsapp.callmebotPhone || "",
      callmebotApiKeyConfigured: Boolean(config.whatsapp.callmebotApiKey),
      callmebotApiKeyMask: maskSecret(config.whatsapp.callmebotApiKey),
      phoneNumberId: config.whatsapp.phoneNumberId || "",
      accessTokenConfigured: Boolean(config.whatsapp.accessToken),
      accessTokenMask: maskSecret(config.whatsapp.accessToken),
      recipientPhone: config.whatsapp.recipientPhone || "",
    },
  };
}

async function getNotificationConfig(forceFresh = false) {
  if (!forceFresh && cachedConfig && Date.now() - cachedConfigAt < CONFIG_CACHE_TTL_MS) {
    return cachedConfig;
  }
  try {
    const setting = await DB.models.SiteSetting.findOne({
      where: { id: 1 },
      attributes: ["id", "notificationSettings"],
    });
    cachedConfig = parseStoredConfig(setting?.notificationSettings);
    cachedConfigAt = Date.now();
    return cachedConfig;
  } catch (err) {
    console.error("[notify] Failed to load notification settings:", err.message);
    return defaultNotificationConfig();
  }
}

function buildAdminOrderUrl(orderNumber, adminBaseUrl) {
  const origin =
    normalizeBaseUrl(adminBaseUrl) ||
    normalizeBaseUrl(process.env.FRONTEND_URL || process.env.CLIENT_URL || "");
  if (!origin) return "";
  if (!orderNumber) return `${origin}/admin/orders`;
  return `${origin}/admin/orders?order=${encodeURIComponent(String(orderNumber))}`;
}

const TELEGRAM_BOT_TOKEN_RE = /^\d{5,20}:[A-Za-z0-9_-]{20,128}$/;

function formatTelegramError(status, description = "") {
  const desc = String(description || "").trim();
  const lower = desc.toLowerCase();

  if (lower.includes("webhook is active") || lower.includes("deletewebhook")) {
    return "Այս բոտի վրա արդեն ակտիվ webhook է միացված, ուստի ավտոմատ որոնումը չի աշխատում։ Ստեղծեք առանձին նոր բոտ @BotFather-ում կամ ձեռքով մուտքագրեք Ձեր անձնական Chat ID-ն (@userinfobot-ից)։";
  }
  if (lower.includes("bot can't send messages to bots")) {
    return "Chat ID դաշտում մուտքագրված է բոտի սեփական ID-ն։ Բոտը չի կարող նամակ ուղարկել ինքն իրեն․ մուտքագրեք Ձեր անձնական Telegram ID-ն (կարող եք ստանալ @userinfobot-ից) կամ խմբի/ալիքի ID-ն։";
  }
  if (lower.includes("chat not found")) {
    return "Նշված Chat ID-ն չի գտնվել։ Համոզվեք, որ ID-ն ճիշտ է, և Telegram-ում բացել եք բոտը ու սեղմել Start։";
  }
  if (lower.includes("bot was blocked by the user")) {
    return "Բոտը արգելափակված է Ձեր Telegram-ում։ Ապաարգելափակեք բոտը, սեղմեք Start և նորից փորձեք։";
  }
  if (lower.includes("can't initiate conversation")) {
    return "Նախ բացեք Ձեր բոտը Telegram-ում և սեղմեք Start, ապա նորից փորձեք։";
  }
  if (status === 401 || lower.includes("unauthorized") || (status === 404 && lower === "not found")) {
    return "Telegram Bot Token-ը սխալ է կամ անվավեր։ Ստուգեք թոքենը @BotFather-ում։";
  }
  return desc
    ? `Telegram սխալ (${status})՝ ${desc}`
    : `Telegram-ի հետ կապի սխալ (${status})։`;
}

async function sendTelegramMessage(text, options = {}) {
  const token = (options.botToken || process.env.TELEGRAM_BOT_TOKEN || "").trim();
  const chatId = (options.chatId || process.env.TELEGRAM_CHAT_ID || "").trim();
  if (!token || !chatId) {
    return { skipped: true, reason: "not_configured" };
  }
  if (!TELEGRAM_BOT_TOKEN_RE.test(token)) {
    throw new Error("Telegram Bot Token-ի ձևաչափը սխալ է (պետք է լինի 123456789:AAH... տեսքով)։");
  }
  const botId = token.split(":")[0];
  if (chatId === botId) {
    throw new Error(formatTelegramError(403, "Forbidden: bot can't send messages to bots"));
  }

  const body = {
    chat_id: chatId,
    text,
    parse_mode: "HTML",
    disable_web_page_preview: true,
  };

  if (options.orderUrl && options.orderUrl.startsWith("https://")) {
    body.reply_markup = {
      inline_keyboard: [
        [
          {
            text: options.buttonText || "📋 Բացել ադմինում",
            url: options.orderUrl,
          },
        ],
      ],
    };
  }

  const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(8000),
  });

  if (!res.ok) {
    const errPayload = await res.json().catch(() => null);
    throw new Error(formatTelegramError(res.status, errPayload?.description));
  }
  return { deliveredVia: "telegram" };
}

async function sendWhatsAppMessage(text, waConfig = {}) {
  const provider = waConfig.provider === "meta" ? "meta" : "callmebot";

  if (provider === "meta") {
    const phoneNumberId = (waConfig.phoneNumberId || "").trim();
    const accessToken = (waConfig.accessToken || "").trim();
    const recipient = (waConfig.recipientPhone || "").replace(/[^\d]/g, "");
    if (!phoneNumberId || !accessToken || !recipient) {
      return { skipped: true, reason: "not_configured" };
    }

    const res = await fetch(
      `https://graph.facebook.com/v21.0/${encodeURIComponent(phoneNumberId)}/messages`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          messaging_product: "whatsapp",
          recipient_type: "individual",
          to: recipient,
          type: "text",
          text: {
            preview_url: true,
            body: text,
          },
        }),
        signal: AbortSignal.timeout(8000),
      },
    );
    if (!res.ok) {
      const errPayload = await res.json().catch(() => null);
      const detail = errPayload?.error?.message ? `: ${errPayload.error.message}` : "";
      throw new Error(`WhatsApp Cloud API ${res.status}${detail}`);
    }
    return { deliveredVia: "whatsapp_meta" };
  }

  // CallMeBot personal WhatsApp gateway sends PII + apikey in GET query strings.
  // Block in production unless explicitly overridden.
  if (
    process.env.NODE_ENV === "production" &&
    String(process.env.ALLOW_UNSAFE_CALLMEBOT || "").trim().toLowerCase() !== "true"
  ) {
    throw new Error(
      "CallMeBot is disabled in production to prevent PII leakage in URL query strings. Use Meta WhatsApp Cloud API instead.",
    );
  }
  const phone = (waConfig.callmebotPhone || "").replace(/[^\d+]/g, "");
  const apiKey = (waConfig.callmebotApiKey || "").trim();
  if (!phone || !apiKey) {
    return { skipped: true, reason: "not_configured" };
  }

  const params = new URLSearchParams({
    phone,
    text,
    apikey: apiKey,
  });
  const res = await fetch(`https://api.callmebot.com/whatsapp.php?${params.toString()}`, {
    method: "GET",
    signal: AbortSignal.timeout(10000),
  });
  if (!res.ok) {
    throw new Error(`WhatsApp CallMeBot API ${res.status}`);
  }
  return { deliveredVia: "whatsapp_callmebot" };
}

function getPaymentLabel(paymentMethod) {
  switch (String(paymentMethod || "").toLowerCase()) {
    case "card":
      return "Քարտով (POS տեղում)";
    case "idram":
      return "Idram";
    case "telcell":
      return "Telcell";
    default:
      return "Կանխիկ (տեղում)";
  }
}

function formatOrderTelegramText(order, orderUrl) {
  const items = Array.isArray(order.items) ? order.items : [];
  const lines = items
    .slice(0, 15)
    .map(
      (i) =>
        `• ${escape(String(i.productName))} (${escape(String(i.selectedPack))}) x${i.quantity} = ${i.lineTotal} ֏`,
    )
    .join("\n");
  const paymentLabel = getPaymentLabel(order.paymentMethod);
  const addressLine = order.deliveryDistrict
    ? `${order.deliveryDistrict}, ${order.address}`
    : order.address;

  return [
    `🛒 <b>Նոր պատվեր ${escape(String(order.orderNumber))}</b>`,
    `👤 Հաճախորդ՝ ${escape(String(order.customerName))}`,
    `📞 Հեռ.՝ ${escape(String(order.phone))}`,
    `📍 Հասցե՝ ${escape(String(addressLine))}`,
    order.locationMapsUrl ? `🗺 Քարտեզ՝ ${escape(String(order.locationMapsUrl))}` : "",
    `💳 Վճարում՝ ${paymentLabel}`,
    `💰 Ընդամենը՝ <b>${order.total} ֏</b>`,
    lines ? `\n${lines}` : "",
    orderUrl ? `\n🔗 <a href="${escape(orderUrl)}">Բացել պատվերը ադմինում</a>\n${escape(orderUrl)}` : "",
  ]
    .filter(Boolean)
    .join("\n");
}

function formatOrderWhatsAppText(order, orderUrl) {
  const items = Array.isArray(order.items) ? order.items : [];
  const lines = items
    .slice(0, 15)
    .map((i) => `• ${i.productName} (${i.selectedPack}) x${i.quantity} = ${i.lineTotal} ֏`)
    .join("\n");
  const paymentLabel = getPaymentLabel(order.paymentMethod);
  const addressLine = order.deliveryDistrict
    ? `${order.deliveryDistrict}, ${order.address}`
    : order.address;

  return [
    `🛒 *Նոր պատվեր ${order.orderNumber}*`,
    `👤 Հաճախորդ՝ ${order.customerName}`,
    `📞 Հեռ.՝ ${order.phone}`,
    `📍 Հասցե՝ ${addressLine}`,
    order.locationMapsUrl ? `🗺 Քարտեզ՝ ${order.locationMapsUrl}` : "",
    `💳 Վճարում՝ ${paymentLabel}`,
    `💰 Ընդամենը՝ *${order.total} ֏*`,
    lines ? `\n${lines}` : "",
    orderUrl ? `\n🔗 Բացել ադմինում՝\n${orderUrl}` : "",
  ]
    .filter(Boolean)
    .join("\n");
}

async function notifyNewOrder(order) {
  if (!order) return;

  const config = await getNotificationConfig();
  const orderUrl = buildAdminOrderUrl(order.orderNumber, config.adminBaseUrl);

  // 1. Telegram notification (non-blocking)
  if (config.telegram.enabled && config.telegram.botToken && config.telegram.chatId) {
    sendTelegramMessage(formatOrderTelegramText(order, orderUrl), {
      botToken: config.telegram.botToken,
      chatId: config.telegram.chatId,
      orderUrl,
    }).catch((err) => {
      console.error("[notify] Telegram notification failed:", err.message);
    });
  }

  // 2. WhatsApp notification (non-blocking)
  if (config.whatsapp.enabled) {
    sendWhatsAppMessage(formatOrderWhatsAppText(order, orderUrl), config.whatsapp).catch(
      (err) => {
        console.error("[notify] WhatsApp notification failed:", err.message);
      },
    );
  }

  // 3. Admin Email notification via Bull queue with retry (non-blocking)
  const adminEmail = process.env.ADMIN_NOTIFICATION_EMAIL || process.env.EMAIL_FROM_EMAIL;
  if (adminEmail && Email.isConfigured()) {
    const payload = {
      type: "sendEmail",
      user: { name: "Admin", email: adminEmail },
      url: orderUrl || "",
      template: "adminNewOrder",
      subject: `Plus-Minus | Նոր պատվեր ${order.orderNumber} (${order.total} ֏)`,
      data: {
        orderNumber: order.orderNumber,
        customerName: order.customerName,
        phone: order.phone,
        address: order.address,
        deliveryDistrict: order.deliveryDistrict,
        paymentMethod: order.paymentMethod,
        total: order.total,
        items: order.items || [],
      },
    };
    jobQueue
      .add("sendEmail", payload, {
        attempts: 3,
        backoff: { type: "exponential", delay: 5000 },
        removeOnComplete: true,
      })
      .catch((err) => {
        console.error("[notify] Failed to enqueue admin email:", err.message);
      });
  }
}

function buildAdminDashboardUrl(adminBaseUrl) {
  const origin =
    normalizeBaseUrl(adminBaseUrl) ||
    normalizeBaseUrl(process.env.ADMIN_URL || process.env.FRONTEND_URL || process.env.CLIENT_URL || "");
  if (!origin) return "";
  return `${origin}/admin`;
}

function formatBookingTelegramText(booking, adminUrl) {
  return [
    `🗓 <b>Նոր գրանցում կայքից</b>`,
    `━━━━━━━━━━━━━━━━`,
    `👤 <b>Անուն՝</b> ${escape(booking.name || "-")}`,
    `📞 <b>Հեռախոս՝</b> <a href="tel:${escape((booking.phone || "").replace(/\s+/g, ""))}">${escape(booking.phone || "-")}</a>`,
    booking.email ? `✉️ <b>Էլ. փոստ՝</b> ${escape(booking.email)}` : "",
    `🏥 <b>Ծառայություն՝</b> ${escape(booking.serviceTitle || booking.serviceId || "-")}`,
    `📅 <b>Օր՝</b> ${escape(booking.date || "Առաջիկա օր")}`,
    `⏰ <b>Ժամ՝</b> ${escape(booking.time || "Համաձայնեցմամբ")}`,
    booking.notes ? `📝 <b>Նշումներ՝</b> ${escape(booking.notes)}` : "",
    booking.serviceCode ? `🔖 <b>Կոդ՝</b> <code>${escape(booking.serviceCode)}</code>` : "",
    adminUrl ? `\n🔗 <a href="${escape(adminUrl)}">Բացել ադմին վահանակը</a>` : "",
  ]
    .filter(Boolean)
    .join("\n");
}

async function notifyNewBooking(booking) {
  if (!booking) return;

  const config = await getNotificationConfig();
  const adminUrl = buildAdminDashboardUrl(config.adminBaseUrl);

  if (config.telegram.enabled && config.telegram.botToken && config.telegram.chatId) {
    sendTelegramMessage(formatBookingTelegramText(booking, adminUrl), {
      botToken: config.telegram.botToken,
      chatId: config.telegram.chatId,
      orderUrl: adminUrl,
      buttonText: "📋 Բացել գրանցումը ադմինում",
    }).catch((err) => {
      console.error("[notify] Telegram booking notification failed:", err.message);
    });
  }
}

async function sendTestNotification(channel) {
  const config = await getNotificationConfig(true);
  const adminUrl = buildAdminDashboardUrl(config.adminBaseUrl);

  if (channel === "telegram") {
    if (!config.telegram.botToken || !config.telegram.chatId) {
      throw new Error("Խնդրում ենք լրացնել Telegram Bot Token-ը և Chat ID-ն և պահպանել։");
    }
    const text = [
      "✅ <b>KINEZO · Թեստային ծանուցում</b>",
      "Telegram ինտեգրացիան հաջողությամբ միացված է։ Կայքում նոր գրանցում լինելուն պես ծանուցումը միանգամից կգա այստեղ։",
      adminUrl ? `\n🔗 <a href="${escape(adminUrl)}">Բացել ադմին վահանակը</a>` : "",
    ]
      .filter(Boolean)
      .join("\n");
    return sendTelegramMessage(text, {
      botToken: config.telegram.botToken,
      chatId: config.telegram.chatId,
      orderUrl: adminUrl,
      buttonText: "📋 Բացել ադմին վահանակը",
    });
  }

  if (channel === "whatsapp") {
    const wa = config.whatsapp;
    const isMetaReady = wa.provider === "meta" && wa.phoneNumberId && wa.accessToken && wa.recipientPhone;
    const isCallMeBotReady = wa.provider !== "meta" && wa.callmebotPhone && wa.callmebotApiKey;
    if (!isMetaReady && !isCallMeBotReady) {
      throw new Error("Խնդրում ենք լրացնել WhatsApp-ի տվյալները և պահպանել։");
    }
    const text = [
      "✅ *KINEZO · Թեստային ծանուցում*",
      "WhatsApp ինտեգրացիան հաջողությամբ միացված է։ Նոր գրանցումները միանգամից կգան այստեղ։",
      adminUrl ? `\n🔗 Ադմին վահանակ՝\n${adminUrl}` : "",
    ]
      .filter(Boolean)
      .join("\n");
    return sendWhatsAppMessage(text, wa);
  }

  throw new Error("Անվավեր ծանուցման ալիք");
}

module.exports = {
  notifyNewOrder,
  notifyNewBooking,
  sendTelegramMessage,
  sendWhatsAppMessage,
  sendTestNotification,
  formatTelegramError,
  getNotificationConfig,
  parseStoredConfig,
  serializeConfigForStorage,
  toPublicAdminConfig,
  invalidateNotificationConfigCache,
  normalizeBaseUrl,
};
