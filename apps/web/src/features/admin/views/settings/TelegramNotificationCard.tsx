import { useEffect, useState } from 'react';
import {
  Bell,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  HelpCircle,
  Loader2,
  Search,
  Send,
} from 'lucide-react';
import { apiRequest } from '@/lib/apiClient';
import { useAdminStore } from '@/features/admin/context/AdminStoreContext';

interface TelegramNotificationConfig {
  enabled: boolean;
  botTokenConfigured: boolean;
  botTokenMask: string;
  botToken?: string;
  chatId: string;
}

interface NotificationResponse {
  status: string;
  notifications?: {
    telegram?: TelegramNotificationConfig;
  };
}

interface DetectChatResponse {
  status: string;
  chatId: string;
  chatTitle?: string;
}

export function TelegramNotificationCard() {
  const { showToast } = useAdminStore();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [detecting, setDetecting] = useState(false);
  const [showGuide, setShowGuide] = useState(false);
  const [showToken, setShowToken] = useState(false);

  const [enabled, setEnabled] = useState(false);
  const [botToken, setBotToken] = useState('');
  const [botTokenConfigured, setBotTokenConfigured] = useState(false);
  const [chatId, setChatId] = useState('');

  useEffect(() => {
    let active = true;
    apiRequest<NotificationResponse>('/api/v1/site-settings/notifications', {
      bypassCache: true,
    })
      .then((res) => {
        if (!active) return;
        const tg = res.notifications?.telegram;
        if (tg) {
          setEnabled(Boolean(tg.enabled));
          setBotTokenConfigured(Boolean(tg.botTokenConfigured));
          setBotToken(tg.botToken || '');
          setChatId(tg.chatId || '');
        }
      })
      .catch(() => {
        // Keep defaults if unable to load
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const persistSettings = async (override?: {
    enabled?: boolean;
    botToken?: string;
    chatId?: string;
  }) => {
    const nextEnabled = override?.enabled ?? enabled;
    const nextToken = (override?.botToken ?? botToken).trim();
    const nextChatId = (override?.chatId ?? chatId).trim();

    const res = await apiRequest<NotificationResponse>('/api/v1/site-settings/notifications', {
      method: 'PUT',
      body: {
        telegram: {
          enabled: nextEnabled,
          botToken: nextToken,
          chatId: nextChatId,
        },
      },
    });
    const tg = res.notifications?.telegram;
    if (tg) {
      setEnabled(Boolean(tg.enabled));
      setBotTokenConfigured(Boolean(tg.botTokenConfigured));
      setBotToken(tg.botToken || '');
      setChatId(tg.chatId || '');
    }
    return tg;
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    try {
      await persistSettings();
      showToast('success', 'Telegram ծանուցումների կարգավորումները պահպանվեցին');
    } catch (err) {
      showToast(
        'error',
        err instanceof Error ? err.message : 'Չհաջողվեց պահպանել կարգավորումները',
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDetectChatId = async () => {
    if (detecting) return;
    if (!botToken.trim()) {
      showToast('error', 'Նախ մուտքագրեք Telegram Bot Token-ը');
      return;
    }
    setDetecting(true);
    try {
      const res = await apiRequest<DetectChatResponse>(
        '/api/v1/site-settings/notifications/telegram/detect-chat',
        {
          method: 'POST',
          body: { botToken: botToken.trim() },
        },
      );
      if (res.chatId) {
        setChatId(res.chatId);
        await persistSettings({ chatId: res.chatId, enabled: true });
        showToast(
          'success',
          res.chatTitle
            ? `Chat ID-ն գտնվեց և պահպանվեց (${res.chatTitle}: ${res.chatId})`
            : `Chat ID-ն գտնվեց և պահպանվեց (${res.chatId})`,
        );
      }
    } catch (err) {
      showToast(
        'error',
        err instanceof Error ? err.message : 'Չհաջողվեց ավտոմատ գտնել Chat ID-ն',
      );
    } finally {
      setDetecting(false);
    }
  };

  const handleTest = async () => {
    if (testing) return;
    if (!botToken.trim() || !chatId.trim()) {
      showToast('error', 'Լրացրեք և՛ Bot Token-ը, և՛ Chat ID-ն');
      return;
    }
    setTesting(true);
    try {
      await persistSettings();
      await apiRequest('/api/v1/site-settings/notifications/test', {
        method: 'POST',
        body: { channel: 'telegram' },
      });
      showToast('success', 'Թեստային ծանուցումը հաջողությամբ ուղարկվեց Telegram');
    } catch (err) {
      showToast(
        'error',
        err instanceof Error ? err.message : 'Թեստային ծանուցումը չհաջողվեց ուղարկել',
      );
    } finally {
      setTesting(false);
    }
  };

  return (
    <div className="rounded-3xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-xs">
      <div className="flex flex-wrap items-start justify-between gap-3 mb-5">
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#02B0AF]/10 text-[#007675]">
            <Bell className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-extrabold text-slate-900">
                Telegram ծանուցումներ (Նոր գրանցումներ)
              </h2>
              {enabled && botTokenConfigured && chatId && (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 border border-emerald-200/80">
                  <CheckCircle2 className="h-3 w-3" />
                  Ակտիվ
                </span>
              )}
            </div>
            <p className="mt-0.5 text-xs text-slate-500">
              Կայքում նոր այց գրանցելուն պես ակնթարթային ծանուցում ստացեք Ձեր Telegram-ում կամ ալիքում
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowGuide((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-600 hover:border-[#02B0AF]/50 hover:text-[#007675] transition-colors cursor-pointer"
        >
          <HelpCircle className="h-3.5 w-3.5" />
          <span>Ինչպե՞ս միացնել</span>
        </button>
      </div>

      {showGuide && (
        <div className="mb-5 rounded-2xl bg-teal-50/60 border border-teal-200/70 p-4 text-xs text-slate-700 space-y-1.5 leading-relaxed">
          <p className="font-bold text-[#007675]">Միացման քայլերը (1 րոպե)՝</p>
          <p>
            1. Telegram-ում բացեք <b>@BotFather</b>, ուղարկեք{' '}
            <code className="px-1 py-0.5 rounded bg-white border border-teal-200">/newbot</code> և
            պատճենեք ստացված <b>Bot Token</b>-ը։
          </p>
          <p>
            2. Բացեք Ձեր ստեղծած բոտը Telegram-ում և սեղմեք <b>Start</b> (կամ ավելացրեք բոտին Ձեր
            խմբում/ալիքում որպես ադմին ու գրեք մի բառ)։
          </p>
          <p>
            3. Սեղմեք ներքևի <b>«Գտնել ID-ն»</b> կոճակը — Chat ID-ն ավտոմատ կլրացվի և կպահպանվի։
          </p>
          <p>
            4. Սեղմեք <b>«Ուղարկել թեստային ծանուցում»</b>՝ համոզվելու համար, որ նամակը գալիս է։
          </p>
        </div>
      )}

      {loading ? (
        <div className="flex items-center gap-2 py-4 text-xs text-slate-400">
          <Loader2 className="h-4 w-4 animate-spin" />
          <span>Բեռնվում է...</span>
        </div>
      ) : (
        <form onSubmit={handleSave} className="space-y-4">
          <label className="group inline-flex items-center gap-2.5 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={enabled}
              onChange={(e) => setEnabled(e.target.checked)}
              className="sr-only"
            />
            <span
              className={`flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-md border transition-all duration-150 ${
                enabled
                  ? 'bg-[#02B0AF] border-[#02B0AF] text-white shadow-2xs'
                  : 'bg-white border-slate-300 group-hover:border-[#02B0AF]/60'
              }`}
            >
              {enabled && <Check className="h-3 w-3 stroke-[3.2] text-white" />}
            </span>
            <span className="text-xs sm:text-[13px] font-bold text-slate-800">
              Միացնել Telegram ծանուցումները նոր գրանցումների համար
            </span>
          </label>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Telegram Bot Token
              </label>
              <div className="relative">
                <input
                  type={showToken ? 'text' : 'password'}
                  autoComplete="off"
                  value={botToken}
                  onChange={(e) => setBotToken(e.target.value)}
                  placeholder="Օր.՝ 123456789:AAH..."
                  className="w-full h-10 rounded-xl border border-slate-200 bg-slate-50/80 pl-3.5 pr-10 text-xs sm:text-[13px] text-slate-800 focus:border-[#02B0AF] focus:bg-white focus:outline-none transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowToken((v) => !v)}
                  aria-label={showToken ? 'Թաքցնել թոքենը' : 'Ցուցադրել թոքենը'}
                  className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-400 hover:text-slate-700 transition-colors cursor-pointer"
                >
                  {showToken ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Telegram Chat ID / Ալիքի ID
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  autoComplete="off"
                  value={chatId}
                  onChange={(e) => setChatId(e.target.value)}
                  placeholder="Օր.՝ 123456789 կամ -1001234567890"
                  className="w-full h-10 rounded-xl border border-slate-200 bg-slate-50/80 px-3.5 text-xs sm:text-[13px] text-slate-800 focus:border-[#02B0AF] focus:bg-white focus:outline-none transition-colors"
                />
                <button
                  type="button"
                  onClick={handleDetectChatId}
                  disabled={detecting || !botToken.trim()}
                  title="Ավտոմատ գտնել Chat ID-ն բոտի վերջին հաղորդագրությունից"
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-[#02B0AF]/40 bg-[#02B0AF]/10 px-3 text-xs font-bold text-[#007675] hover:bg-[#02B0AF]/20 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {detecting ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Search className="h-3.5 w-3.5" />
                  )}
                  <span>Գտնել ID-ն</span>
                </button>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-full bg-[#007675] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#005f5e] transition-colors cursor-pointer disabled:opacity-60"
            >
              {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              <span>{saving ? 'Պահպանվում է...' : 'Պահպանել'}</span>
            </button>

            <button
              type="button"
              onClick={handleTest}
              disabled={testing || !botToken.trim() || !chatId.trim()}
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 hover:border-[#02B0AF] hover:text-[#007675] transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {testing ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Send className="h-3.5 w-3.5" />
              )}
              <span>{testing ? 'Ուղարկվում է...' : 'Ուղարկել թեստային ծանուցում'}</span>
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
