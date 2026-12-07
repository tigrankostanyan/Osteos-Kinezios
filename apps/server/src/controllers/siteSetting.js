"use strict";
const DB = require("../models");
const cache = require("../utils/cache");
const AppError = require("../utils/appError");
const catchAsync = require("../utils/catchAsync");
const Files = require("./File");
const { runInTransaction } = require("../utils/transaction");
const { throwIfUploadFailed } = require("../utils/upload");
const { serializeFiles, findFileUrl } = require("../utils/fileDto");
const { encryptPii } = require("../lib/piiCrypto");
const { SITE_SETTINGS_KEY, SITE_SETTINGS_TTL } = require("../constants/cache");
const { isDbUnavailableError } = require("../utils/dbUnavailable");
const {
  getNotificationConfig,
  parseStoredConfig,
  serializeConfigForStorage,
  toPublicAdminConfig,
  invalidateNotificationConfigCache,
  sendTestNotification,
  formatTelegramError,
} = require("../utils/notify");

const PUBLIC_SETTING_KEYS = new Set([
  // Brand & Contacts
  "brandName",
  "brandTagline",
  "footerDesc",
  "hoursWeekdays",
  "hoursSaturday",
  "hoursSunday",
  "phoneDisplay",
  "email",
  "address",
  // Hero & Stats
  "heroTitleLine1",
  "heroTitleHighlight",
  "heroTitleLine2",
  "heroSubtitle",
  "heroPrimaryCta",
  "heroSymptomCta",
  "heroTag1",
  "heroTag2",
  "heroTag3",
  "heroTag4",
  "heroRatingVal",
  "heroRatingDesc",
  "heroStat1Num",
  "heroStat1Text",
  "heroStat2Num",
  "heroStat2Text",
  "statSatisfied",
  "statCases",
  "statYears",
  "statPatientsTotal",
  "diagnosticBadge1Title",
  "diagnosticBadge1Val",
  "diagnosticBadge1Status",
  "diagnosticBadge2Title",
  "diagnosticBadge2Val",
  "diagnosticBadge2Status",
  "diagnosticStep1Title",
  "diagnosticStep1Subtitle",
  "diagnosticStep1F1",
  "diagnosticStep1F2",
  "diagnosticStep1F3",
  "diagnosticStep2Title",
  "diagnosticStep2Subtitle",
  "diagnosticStep2F1",
  "diagnosticStep2F2",
  "diagnosticStep2F3",
  "diagnosticStep3Title",
  "diagnosticStep3Subtitle",
  "diagnosticStep3F1",
  "diagnosticStep3F2",
  "diagnosticStep3F3",
  "comparisonTag",
  "comparisonTitle",
  "comparisonSubtitle",
  "standardBadge",
  "standardTreatmentPrice",
  "standardCaption",
  "standardWaitVal",
  "standardCostVal",
  "standardRootVal",
  "kinezoBadge",
  "kinezoPrice",
  "kinezoCaption",
  "kinezoWaitVal",
  "kinezoCostVal",
  "kinezoRootVal",
  "aboutTag",
  "aboutTitle",
  "specialistName",
  "specialistRole",
  "specialistSubtitle",
  "specialistExpBadge",
  "specialistCred1",
  "specialistCred2",
  "specialistCred3",
  "aboutFeat1Title",
  "aboutFeat1Desc",
  "aboutFeat2Title",
  "aboutFeat2Desc",
  "aboutFeat3Title",
  "aboutFeat3Desc",
  "aboutVideoBadge",
  // Other headings
  "processTitle",
  "testimonialsTitle",
]);

const ALLOWED_ADMIN_SETTING_KEYS = new Set([...PUBLIC_SETTING_KEYS]);

const MEDIA_SLOTS = [
  "logo_img",
  "hero_doctor_img",
  "hero_clinic_img",
  "specialist_img",
  "diagnostic_img",
  "about_clinic_img",
  "about_consult_img",
];

function parseSettingsJson(raw) {
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

function buildMediaMap(files) {
  return {
    logo: findFileUrl(files, "logo_img"),
    heroDoctor: findFileUrl(files, "hero_doctor_img"),
    heroClinic: findFileUrl(files, "hero_clinic_img"),
    specialist: findFileUrl(files, "specialist_img"),
    diagnostic: findFileUrl(files, "diagnostic_img"),
    aboutClinic: findFileUrl(files, "about_clinic_img"),
    aboutConsult: findFileUrl(files, "about_consult_img"),
  };
}

async function loadSiteSetting(t, includeFiles = true) {
  let setting = await DB.models.SiteSetting.findOne({
    where: { id: 1 },
    include: includeFiles ? [{ association: "files" }] : undefined,
    transaction: t,
  });
  if (!setting) {
    setting = await DB.models.SiteSetting.create({ id: 1 }, { transaction: t });
    if (includeFiles) {
      await setting.reload({
        include: [{ association: "files" }],
        transaction: t,
      });
    }
  }
  return setting;
}

function formatSiteSettingResponse(setting, includeAdminKeys = false) {
  const raw = parseSettingsJson(setting.settingsJson);
  const filtered = {};
  const allowed = includeAdminKeys ? ALLOWED_ADMIN_SETTING_KEYS : PUBLIC_SETTING_KEYS;
  for (const [k, v] of Object.entries(raw)) {
    if (allowed.has(k) && k !== "chatApiKey") {
      filtered[k] = v;
    }
  }
  const files = serializeFiles(setting.files || []);
  const response = {
    settings: filtered,
    media: buildMediaMap(setting.files || []),
    files,
  };
  return response;
}

exports.getPublicSiteSettings = catchAsync(async (req, res) => {
  const cached = await cache.get(SITE_SETTINGS_KEY);
  if (cached) {
    return res.status(200).json({
      status: "success",
      fromCache: true,
      ...cached,
    });
  }
  try {
    const setting = await loadSiteSetting(null, true);
    const payload = formatSiteSettingResponse(setting, false);
    await cache.set(SITE_SETTINGS_KEY, payload, SITE_SETTINGS_TTL);
    return res.status(200).json({
      status: "success",
      fromCache: false,
      ...payload,
    });
  } catch (err) {
    if (isDbUnavailableError(err)) {
      return res.status(200).json({
        status: "success",
        degraded: true,
        fromCache: false,
        settings: {},
        media: {},
        files: [],
      });
    }
    throw err;
  }
});

exports.getAdminSiteSettings = catchAsync(async (req, res) => {
  const setting = await loadSiteSetting(null, true);
  res.status(200).json({
    status: "success",
    ...formatSiteSettingResponse(setting, true),
  });
});

exports.updateSiteSettings = catchAsync(async (req, res) => {
  const result = await runInTransaction(async (t) => {
    const setting = await loadSiteSetting(t, true);
    const current = parseSettingsJson(setting.settingsJson);
    const body = req.body || {};
    const next = { ...current };
    const updates = {};

    for (const [k, v] of Object.entries(body)) {
      if (!ALLOWED_ADMIN_SETTING_KEYS.has(k)) continue;
      if (["statSatisfied", "statCases", "statYears"].includes(k)) {
        const num = Number(v);
        if (Number.isFinite(num)) {
          next[k] = Math.round(num);
        }
        continue;
      }
      if (typeof v === "string") {
        next[k] = v.trim().slice(0, 2000);
      }
    }

    if (req.files) {
      for (const slot of MEDIA_SLOTS) {
        if (req.files[slot]) {
          const uploaded = await new Files(setting, req.files[slot], { transaction: t }).replace(slot);
          throwIfUploadFailed(uploaded, `Failed to upload ${slot}`);
          const createdFile = await setting.createFile(
            { ...uploaded.table, row_id: setting.id },
            { transaction: t },
          );
          if (Array.isArray(setting.files)) {
            setting.files.push(createdFile);
          }
        }
      }
    }

    updates.settingsJson = JSON.stringify(next);
    await setting.update(updates, { transaction: t });
    await t.commit();
    await setting.reload({ include: [{ association: "files" }] });
    return formatSiteSettingResponse(setting, true);
  });

  await cache.del(SITE_SETTINGS_KEY);
  res.status(200).json({ status: "success", ...result });
});

exports.deleteSiteMedia = catchAsync(async (req, res) => {
  const slot = String(req.params.slot || "");
  if (!MEDIA_SLOTS.includes(slot)) {
    throw new AppError("Invalid media slot", 400);
  }
  await runInTransaction(async (t) => {
    const setting = await loadSiteSetting(t, true);
    const matching = (setting.files || []).filter((f) => f.name_used === slot);
    if (matching.length === 0) throw new AppError("Media file not found", 404);
    for (const file of matching) {
      await file.destroy({ transaction: t });
    }
    await t.commit();
  });
  await cache.del(SITE_SETTINGS_KEY);
  res.status(200).json({ status: "success" });
});

exports.getNotificationSettings = catchAsync(async (req, res) => {
  const config = await getNotificationConfig(true);
  const pub = toPublicAdminConfig(config);
  res.status(200).json({
    status: "success",
    notifications: {
      ...pub,
      telegram: {
        ...pub.telegram,
        botToken: config.telegram.botToken || "",
      },
    },
  });
});

exports.updateNotificationSettings = catchAsync(async (req, res) => {
  const body = req.body || {};
  const tgInput = body.telegram || {};

  const updated = await runInTransaction(async (t) => {
    const setting = await loadSiteSetting(t, false);
    const current = parseStoredConfig(setting.notificationSettings);

    const nextBotToken =
      typeof tgInput.botToken === "string"
        ? tgInput.botToken.trim()
        : current.telegram.botToken;

    const nextChatId =
      typeof tgInput.chatId === "string" ? tgInput.chatId.trim() : current.telegram.chatId;

    const nextEnabled =
      typeof tgInput.enabled === "boolean" ? tgInput.enabled : current.telegram.enabled;

    const nextConfig = {
      ...current,
      adminBaseUrl:
        typeof body.adminBaseUrl === "string" && body.adminBaseUrl.trim()
          ? body.adminBaseUrl.trim()
          : current.adminBaseUrl,
      telegram: {
        enabled: nextEnabled,
        botToken: nextBotToken,
        chatId: nextChatId,
      },
    };

    const serialized = serializeConfigForStorage(nextConfig);
    await setting.update({ notificationSettings: serialized }, { transaction: t });
    await t.commit();
    const pub = toPublicAdminConfig(nextConfig);
    return {
      ...pub,
      telegram: {
        ...pub.telegram,
        botToken: nextConfig.telegram.botToken || "",
      },
    };
  });

  invalidateNotificationConfigCache();
  res.status(200).json({
    status: "success",
    notifications: updated,
  });
});

exports.detectTelegramChatId = catchAsync(async (req, res) => {
  const config = await getNotificationConfig(true);
  const token = String(req.body?.botToken || config.telegram.botToken || "").trim();
  if (!token) {
    throw new AppError("Նախ մուտքագրեք Telegram Bot Token-ը", 400);
  }
  const resp = await fetch(`https://api.telegram.org/bot${token}/getUpdates?limit=15`, {
    signal: AbortSignal.timeout(8000),
  });
  const data = await resp.json().catch(() => null);
  if (!resp.ok || !data?.ok) {
    throw new AppError(
      formatTelegramError(resp.status, data?.description),
      400,
    );
  }
  const updates = Array.isArray(data.result) ? data.result : [];
  let chat = null;
  for (let i = updates.length - 1; i >= 0; i -= 1) {
    const u = updates[i];
    const candidate =
      u?.message?.chat ||
      u?.channel_post?.chat ||
      u?.my_chat_member?.chat ||
      u?.edited_message?.chat;
    if (candidate?.id !== undefined) {
      chat = candidate;
      break;
    }
  }
  if (!chat) {
    throw new AppError(
      "Չգտնվեց ոչ մի հաղորդագրություն։ Բացեք Ձեր բոտը Telegram-ում, սեղմեք Start (կամ գրեք մի բառ) ու նորից փորձեք։",
      404,
    );
  }
  res.status(200).json({
    status: "success",
    chatId: String(chat.id),
    chatTitle: chat.title || [chat.first_name, chat.last_name].filter(Boolean).join(" ") || chat.username || "",
  });
});

exports.testNotificationSettings = catchAsync(async (req, res) => {
  const channel = String(req.body?.channel || "telegram").trim().toLowerCase();
  try {
    const result = await sendTestNotification(channel);
    res.status(200).json({ status: "success", result });
  } catch (err) {
    throw new AppError(err?.message || "Թեստային ծանուցումը ձախողվեց", 400);
  }
});
