"use client";

import { useEffect, useState } from "react";
import { GAMES } from "@/game-engine/registry";
import { useProgress, resetProgress } from "@/game-engine/progress";
import { resetAsked } from "@/game-engine/asked";
import { SESSION_LIMITS } from "@/game-engine/session";
import { clearEvents } from "@/game-engine/events";
import { DAILY_LIMITS, VOICE_SPEEDS, updateSettings, useI18n, useSettings, type MotionPref } from "@/game-engine/settings";
import { clearActivity, dayKey, useActivity } from "@/services/parent/activity";
import { clearMastery } from "@/services/parent/mastery";
import { clearEarned } from "@/games/dressup/rewards";
import { clearRoadmap } from "@/services/parent/roadmap";
import { JourneyCard } from "./JourneyCard";
import { clearJourney } from "@/game-engine/journey";
import { KnowsReport } from "./KnowsReport";
import { RoadmapReport } from "./RoadmapReport";
import { HabitsCard } from "./HabitsCard";
import { WeekReport, minutes } from "./WeekReport";
import { SkillsBoard } from "./SkillsBoard";
import { AppVersion } from "./AppVersion";
import { AGE_GROUPS, type AgeGroup } from "@/game-engine/types";
import { speakParts, unlockAudio } from "@/game-engine/audio";
import { VOICES, voiceClipPaths, type VoiceGender } from "@/voice/catalog";
import { clipsMB } from "@/services/offline/voice-download";
import { LANG_MODES } from "@/i18n/lang";
import { talk } from "@/voice/speech";
import { NameRecorder } from "./NameRecorder";
import { UnlockSheet } from "./UnlockSheet";
import { FeedbackSheet } from "./FeedbackSheet";
import { refreshReplies, unreadReplies, useFeedbackOutbox } from "@/services/feedback/outbox";
import { PACK_LOCK_ON } from "@/services/premium/lock";
import { usePremium } from "@/services/premium/premium";
import { wipeAllData } from "@/services/storage/wipe";
import { THEMES, getTheme, holidayPickFor, isHolidayTheme } from "@/game-engine/themes";
import { useAppTheme } from "./Seasonal";
import { BirthPicker } from "./BirthPicker";
import { ChildrenCard } from "./ChildrenCard";
import { Icon3D } from "@/components/kids-ui/Icon3D";

function ageLabel(a: AgeGroup) {
  return a === 5 ? "5+ tuổi" : `${a} tuổi`;
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
  <div className="flex flex-col gap-2 border-b border-slate-100 py-4 sm:flex-row sm:items-center sm:justify-between">
    <span className="font-semibold text-slate-700">{label}</span>
    <div className="flex flex-wrap gap-2">{children}</div>
  </div>
);
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
  <button
    type="button"
    aria-pressed={active}
    onClick={onClick}
    className={`min-h-11 rounded-full px-4 py-2 text-sm font-bold ${
      active ? "bg-slate-800 text-white" : "bg-slate-100 text-slate-700"
    }`}
  >
    {children}
  </button>
);
}

/** Simple settings for parents (behind ParentGate). Full Parent Zone comes later. */
const TIPS: [string, string][] = [
  ["📱", "App trước, YouTube sau. Bé chơi app xong mới xem YouTube Kids có hẹn giờ. Đổi thứ tự ngược lại thì bé gần như luôn chọn video."],
  ["🙊", "Đừng hỏi «có muốn chơi app không» khi bé đang xem video. Lúc đó bé hầu như sẽ nói không. Hãy rủ bé trước khi mở video."],
  ["🛑", "Để Gấu Nhỏ kết thúc lần chơi (mục «Mỗi lần chơi» ở trên). Bé dừng lúc còn thích thì hôm sau mới muốn quay lại."],
  ["👨‍👩‍👧", "Ngồi chơi cùng bé 5 phút đầu, hoặc làm một thử thách trong «Chơi cùng bố mẹ». Với bé 2–5 tuổi, bố mẹ chơi cùng hấp dẫn hơn bất kỳ app nào."],
  ["🐶", "Nhắc bé về thú cưng và quà hôm nay: «Cún đang đói đó, mình cho Cún ăn nhé?». Bé quay lại vì nhớ bạn nhỏ, không phải vì bài học."],
  ["📺", "Khi bé mệt, mở «Xem cùng Gấu»: truyện tự kể, bài hát, tranh của bé. Mỗi lần xem chỉ vài truyện rồi tự dừng, không tự phát mãi như video."],
  ["🎉", "Khen việc bé làm («con tìm được ba thứ màu đỏ rồi!»), kể lại cho cả nhà nghe. Bé sẽ muốn chơi tiếp để được khen nữa."],
];

/** Advice for parents on keeping the app ahead of endless videos. */
function ParentTips() {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-b border-slate-100 py-4">
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className="flex w-full items-center justify-between gap-2 text-left font-semibold text-slate-700">
        <span>💡 Mẹo: giúp bé thích quay lại app hơn YouTube</span>
        <span aria-hidden>{open ? "▲" : "▼"}</span>
      </button>
      {open && (
        <ul className="mt-3 grid gap-2">
          {TIPS.map(([icon, text]) => (
            <li key={icon} className="flex gap-3 rounded-2xl bg-amber-50 p-3 text-sm leading-relaxed text-amber-950">
              <span className="text-xl" aria-hidden>
                {icon}
              </span>
              <span>{text}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function SettingsSheet({ onClose }: { onClose: () => void }) {
  const s = useSettings();
  const { t } = useI18n();
  const progress = useProgress(s.child.id);
  const [confirmReset, setConfirmReset] = useState(false);
  const [unlock, setUnlock] = useState(false);
  const [confirmWipe, setConfirmWipe] = useState(false);
  const [feedback, setFeedback] = useState(false);
  const newReplies = unreadReplies(useFeedbackOutbox().sent);
  useEffect(() => {
    // Look for the team's answers each time a parent opens the settings.
    void refreshReplies();
  }, []);
  const premium = usePremium();
  const today = useActivity(s.child.id)[dayKey()]?.seconds ?? 0;
  const look = useAppTheme();

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/40 sm:items-center" role="dialog" aria-modal aria-label="Cài đặt cho bố mẹ">
      <div className="max-h-[92dvh] w-full max-w-xl overflow-y-auto rounded-t-3xl bg-white p-6 font-sans shadow-2xl sm:rounded-3xl">
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-800">Cài đặt cho bố mẹ</h2>
          <button type="button" onClick={onClose} className="min-h-11 rounded-full bg-slate-100 px-4 font-bold text-slate-700">
            Xong
          </button>
        </div>

        {s.child.age >= 4 && s.language !== "en" && <RoadmapReport childId={s.child.id} age={s.child.age} onUnlock={() => setUnlock(true)} />}
        <KnowsReport childId={s.child.id} />
        <HabitsCard childId={s.child.id} />
        <WeekReport childId={s.child.id} />
        <SkillsBoard childId={s.child.id} age={s.child.age} adaptive={s.adaptive} />

        <Row label="Giới hạn thời gian chơi mỗi ngày">
          {DAILY_LIMITS.map((m) => (
            <Chip key={m} active={s.dailyLimit === m} onClick={() => updateSettings({ dailyLimit: m })}>
              {m ? `${m} phút` : "Không giới hạn"}
            </Chip>
          ))}
        </Row>
        <p className="-mt-2 pb-2 text-sm text-slate-500">
          Hôm nay bé đã chơi {minutes(today)}. Hết giờ, Gấu Nhỏ sẽ nhắc bé nghỉ; bố mẹ có thể cho thêm 10 phút.
        </p>

        <Row label="Mỗi lần chơi">
          {SESSION_LIMITS.map((m) => (
            <Chip key={m} active={s.sessionLimit === m} onClick={() => updateSettings({ sessionLimit: m })}>
              {m ? `${m} phút` : "Không giới hạn"}
            </Chip>
          ))}
        </Row>
        <p className="-mt-2 pb-2 text-sm text-slate-500">
          Hết một lần chơi, bé chơi nốt trò đang dở rồi Gấu Nhỏ chúc ngủ ngon và hẹn mai có quà. Gấu ngủ một tiếng, sau đó bé chơi tiếp được. Dừng lúc bé còn vui thì hôm sau bé mới muốn quay lại.
        </p>

        <ParentTips />

        {PACK_LOCK_ON && (
          <Row label="Gói đầy đủ">
            {premium?.unlocked && premium.via !== "trial" ? (
              <span className="font-semibold text-emerald-700">✓ Đã mở khóa</span>
            ) : premium?.via === "trial" ? (
              <Chip active={false} onClick={() => setUnlock(true)}>
                🎁 Dùng thử, còn {premium.trialDaysLeft} ngày · Nhập mã
              </Chip>
            ) : (
              <Chip active={false} onClick={() => setUnlock(true)}>
                Xem / nhập mã
              </Chip>
            )}
          </Row>
        )}

        <div className="border-b border-slate-100 py-4">
          <span className="font-semibold text-slate-700">Giao diện</span>
          <div className="grid grid-cols-2 gap-2 pt-3 sm:grid-cols-4">
            {THEMES.map((th) => {
              const active = look.theme.id === th.id;
              return (
                <button
                  key={th.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    // Picking the holiday that is on goes back to switching by itself;
                    // anything else is the parent's look, kept through this holiday too.
                    // A holiday look picked by hand lasts today; an everyday look becomes the one
                    // the app comes back to after every holiday.
                    const skip = look.season?.key ?? null;
                    if (look.season && th.id === look.season.theme) updateSettings({ seasonal: true, skipSeason: null, holidayPick: null });
                    else if (isHolidayTheme(th.id)) updateSettings({ holidayPick: holidayPickFor(th.id, new Date()), skipSeason: skip });
                    else updateSettings({ theme: th.id, holidayPick: null, skipSeason: skip });
                  }}
                  className={`flex min-h-20 flex-col items-center justify-center gap-1 rounded-2xl border-4 px-2 py-2 text-sm font-bold text-slate-700 ${
                    active ? "border-slate-800" : "border-white shadow"
                  }`}
                  style={{ background: th.bg }}
                >
                  <span className="text-2xl" aria-hidden>
                    <Icon3D e={th.icon} />
                  </span>
                  {th.label}
                </button>
              );
            })}
          </div>
          {look.picked && (
            <p className="mt-3 rounded-2xl bg-amber-50 p-3 text-sm text-amber-900">
              Giao diện «{look.theme.label}» dùng trong hôm nay. Từ mai app tự về «{look.base.label}».
            </p>
          )}
          {look.auto && look.season && (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-amber-50 p-3 text-sm text-amber-900">
              <span>
                Đang dịp {getTheme(look.season.theme).label}, app tự đổi giao diện. Hết dịp sẽ về lại «{look.base.label}».
              </span>
              <button
                type="button"
                onClick={() => updateSettings({ skipSeason: look.season!.key, holidayPick: null })}
                className="min-h-11 rounded-full bg-white px-4 font-bold text-amber-900 shadow-sm"
              >
                Dùng lại «{look.base.label}»
              </button>
            </div>
          )}
        </div>
        <Row label="Tự đổi giao diện vào ngày lễ">
          <Chip active={s.seasonal} onClick={() => updateSettings({ seasonal: true, skipSeason: null })}>Bật</Chip>
          <Chip active={!s.seasonal} onClick={() => updateSettings({ seasonal: false })}>Tắt</Chip>
        </Row>
        <p className="-mt-2 pb-2 text-sm text-slate-500">
          {THEMES.filter((th) => th.season)
            .map((th) => `${th.label} (${th.season})`)
            .join(", ")}
          . Hết dịp lễ, app tự về giao diện thường bố mẹ chọn gần nhất. Bố mẹ chọn giao diện khác trong dịp lễ thì app giữ lựa chọn đó đến hết dịp.
        </p>

        <ChildrenCard />

        <Row label="Tên gọi của bé">
          <input
            value={s.child.nickname}
            maxLength={20}
            onChange={(e) => updateSettings({ child: { nickname: e.target.value } })}
            className="min-h-11 w-44 rounded-xl border border-slate-200 px-3"
            aria-label="Tên gọi của bé"
          />
        </Row>
        <NameRecorder childId={s.child.id} nickname={s.child.nickname} />

        <Row label="Tháng/năm sinh (tuổi tự lên)">
          <BirthPicker key={s.child.birth ? `${s.child.birth.year}-${s.child.birth.month}` : "none"} birth={s.child.birth} />
        </Row>

        <Row label="Độ tuổi (điều chỉnh độ khó)">
          {AGE_GROUPS.map((a) => (
            <Chip key={a} active={s.child.age === a} onClick={() => updateSettings({ child: { age: a, birth: null } })}>
              {ageLabel(a)}
            </Chip>
          ))}
        </Row>

        <Row label="Tự đổi độ khó theo kết quả của bé">
          <Chip active={s.adaptive} onClick={() => updateSettings({ adaptive: true })}>Bật</Chip>
          <Chip active={!s.adaptive} onClick={() => updateSettings({ adaptive: false })}>Tắt</Chip>
        </Row>
        <p className="-mt-2 pb-2 text-sm text-slate-500">
          Bé được 3 sao ba lần liền thì trò đó khó lên một bậc; hai lần liền chỉ 1 sao thì dễ đi một bậc. Không lệch quá một bậc so với tuổi đã chọn.
        </p>

        <Row label="Tự chơi tiếp không cần chạm">
          <Chip active={s.autoPlay} onClick={() => updateSettings({ autoPlay: true })}>Bật</Chip>
          <Chip active={!s.autoPlay} onClick={() => updateSettings({ autoPlay: false })}>Tắt</Chip>
        </Row>
        <p className="-mt-2 pb-2 text-sm text-slate-500">
          Khi bật: mở app sau 5 giây tự vào trạm đang sáng trên bản đồ, chơi xong tự sang lượt sau và trò sau. Mặc định tắt để bé tự chọn chơi tiếp hay dừng; nên bật chỉ khi bố mẹ ngồi cùng.
        </p>

        <JourneyCard />
        <Row label="Các trò trong Góc chơi">
          <Chip active={!s.showAllGames} onClick={() => updateSettings({ showAllGames: false })}>Mở dần theo bản đồ</Chip>
          <Chip active={s.showAllGames} onClick={() => updateSettings({ showAllGames: true })}>Hiện tất cả</Chip>
        </Row>

        <Row label="Trò chưa hợp tuổi của bé (khi hiện tất cả)">
          <Chip active={!s.hideOutOfAge} onClick={() => updateSettings({ hideOutOfAge: false })}>Để cuối danh sách</Chip>
          <Chip active={s.hideOutOfAge} onClick={() => updateSettings({ hideOutOfAge: true })}>Ẩn đi</Chip>
        </Row>

        <Row label="Âm thanh hiệu ứng (đúng, sai, chạm)">
          <Chip active={s.sound} onClick={() => updateSettings({ sound: true })}>Bật</Chip>
          <Chip active={!s.sound} onClick={() => updateSettings({ sound: false })}>Tắt</Chip>
        </Row>

        <Row label="Ngôn ngữ cho bé">
          {LANG_MODES.map((m) => (
            <Chip
              key={m.id}
              active={s.language === m.id}
              onClick={() => {
                unlockAudio();
                updateSettings({ language: m.id });
                void speakParts(talk(m.id).sample);
              }}
            >
              {m.label}
            </Chip>
          ))}
        </Row>
        <p className="-mt-2 pb-2 text-sm text-slate-500">{LANG_MODES.find((m) => m.id === s.language)?.hint}</p>

        <Row label="Giọng đọc hướng dẫn">
          <Chip active={s.voice} onClick={() => updateSettings({ voice: true })}>Bật</Chip>
          <Chip active={!s.voice} onClick={() => updateSettings({ voice: false })}>Tắt</Chip>
        </Row>

        <Row label="Giọng đọc">
          {(Object.keys(VOICES) as VoiceGender[]).map((g) => (
            <Chip
              key={g}
              active={s.voiceGender === g}
              onClick={() => {
                unlockAudio();
                updateSettings({ voiceGender: g, voice: true });
                void speakParts(t.sample);
              }}
            >
              {VOICES[g].label}
            </Chip>
          ))}
          <Chip
            active={false}
            onClick={() => {
              unlockAudio();
              void speakParts(t.sample);
            }}
          >
            Nghe thử
          </Chip>
        </Row>

        <Row label="Tải giọng để chơi không cần mạng">
          <Chip active={!s.voiceOnData} onClick={() => updateSettings({ voiceOnData: false })}>Chỉ khi có Wi-Fi</Chip>
          <Chip active={s.voiceOnData} onClick={() => updateSettings({ voiceOnData: true })}>Cả khi dùng 4G</Chip>
        </Row>
        <p className="-mt-2 pb-2 text-sm text-slate-500">
          Mỗi giọng khoảng {clipsMB(voiceClipPaths(s.voiceGender).length)} MB. Chưa tải xong thì bé vẫn nghe được khi có mạng.
        </p>

        <Row label="Tốc độ đọc">
          {VOICE_SPEEDS.map((v) => (
            <Chip
              key={v.value}
              active={s.voiceSpeed === v.value}
              onClick={() => {
                unlockAudio();
                updateSettings({ voiceSpeed: v.value, voice: true });
                void speakParts(t.sample);
              }}
            >
              {v.label}
            </Chip>
          ))}
        </Row>

        <Row label="Chuyển động">
          {(
            [
              ["system", "Theo máy"],
              ["reduce", "Giảm"],
              ["full", "Đầy đủ"],
            ] as [MotionPref, string][]
          ).map(([v, label]) => (
            <Chip key={v} active={s.motion === v} onClick={() => updateSettings({ motion: v })}>
              {label}
            </Chip>
          ))}
        </Row>

        <div className="py-4">
          <h3 className="mb-2 font-semibold text-slate-700">Từng trò (từ trước đến nay, lưu trên máy này)</h3>
          <ul className="grid gap-1 text-sm text-slate-600">
            {GAMES.map((g) => {
              const p = progress[g.id];
              return (
                <li key={g.id} className="flex justify-between rounded-lg bg-slate-50 px-3 py-2">
                  <span>
                    <Icon3D e={g.icon} /> {g.title}
                  </span>
                  <span>
                    {p ? `${p.plays} lần · xong ${p.completions} · ${minutes(p.activeSeconds)}` : "Chưa chơi"}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="flex flex-col gap-2 border-b border-slate-100 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="font-semibold text-slate-700">Góp ý cho Little World</h3>
            <p className="text-sm text-slate-500">Gặp lỗi hay có ý tưởng cho bất cứ phần nào của app? Bố mẹ nhắn ở đây nhé.</p>
            {newReplies > 0 && (
              <p className="pt-1 text-sm font-bold text-rose-600">💬 Có {newReplies} câu trả lời mới cho góp ý của bố mẹ</p>
            )}
          </div>
          <button
            type="button"
            onClick={() => setFeedback(true)}
            className="min-h-11 shrink-0 rounded-full bg-sky-600 px-4 text-sm font-bold text-white"
          >
            {newReplies > 0 ? "✉️ Xem trả lời" : "✉️ Gửi góp ý"}
          </button>
        </div>

        <AppVersion />

        <div className="flex items-center justify-between gap-3 pt-2">
          {confirmReset ? (
            <>
              <span className="text-sm text-slate-600">Xóa toàn bộ tiến trình trên máy này?</span>
              <div className="flex gap-2">
                <button type="button" onClick={() => setConfirmReset(false)} className="min-h-11 rounded-full bg-slate-100 px-4 text-sm font-bold">
                  Không
                </button>
                <button
                  type="button"
                  onClick={() => {
                    resetProgress(s.child.id);
                    resetAsked(s.child.id);
                    clearActivity(s.child.id);
                    clearMastery(s.child.id);
                    clearRoadmap(s.child.id);
                    clearJourney(s.child.id);
                    clearEarned(s.child.id);
                    clearEvents();
                    setConfirmReset(false);
                  }}
                  className="min-h-11 rounded-full bg-rose-600 px-4 text-sm font-bold text-white"
                >
                  Xóa
                </button>
              </div>
            </>
          ) : (
            <button type="button" onClick={() => setConfirmReset(true)} className="min-h-11 rounded-full bg-rose-50 px-4 text-sm font-bold text-rose-700">
              Xóa tiến trình
            </button>
          )}
        </div>
        <div className="mt-4 rounded-2xl bg-slate-50 p-4">
          <p className="text-sm font-bold text-slate-700">Dữ liệu và quyền riêng tư</p>
          <p className="pt-1 text-xs leading-relaxed text-slate-500">
            Mọi dữ liệu của bé (tên gọi, tiến trình, tranh vẽ, bản ghi tên) chỉ lưu trên máy này, không gửi đi đâu. Chỉ góp ý bố mẹ tự
            viết và bấm gửi mới được gửi đi.
          </p>
          {confirmWipe ? (
            <div className="pt-3">
              <p className="text-sm text-slate-700">
                Xoá hết tên gọi, cài đặt, tiến trình, tranh vẽ và bản ghi tên trên máy này? Nếu đã mở Gói Thế giới bằng mã, bạn cần nhập lại mã.
              </p>
              <div className="flex gap-2 pt-2">
                <button type="button" onClick={() => setConfirmWipe(false)} className="min-h-11 rounded-full bg-white px-4 text-sm font-bold">
                  Không
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await wipeAllData();
                    window.location.replace("/");
                  }}
                  className="min-h-11 rounded-full bg-rose-600 px-4 text-sm font-bold text-white"
                >
                  Xoá toàn bộ
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-3 pt-3 text-sm font-bold">
              <button type="button" onClick={() => setConfirmWipe(true)} className="min-h-11 rounded-full bg-rose-50 px-4 text-rose-700">
                Xoá toàn bộ dữ liệu
              </button>
              <a href="/privacy" target="_blank" className="text-sky-700 underline">
                Chính sách riêng tư
              </a>
              <a href="/terms" target="_blank" className="text-sky-700 underline">
                Điều khoản
              </a>
            </div>
          )}
        </div>
      </div>
      {unlock && <UnlockSheet onClose={() => setUnlock(false)} />}
      {feedback && <FeedbackSheet onClose={() => setFeedback(false)} />}
    </div>
  );
}
