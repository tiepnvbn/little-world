"use client";

import { useState } from "react";
import { GAMES } from "@/game-engine/registry";
import { useProgress, resetProgress } from "@/game-engine/progress";
import { clearEvents } from "@/game-engine/events";
import { VOICE_SPEEDS, updateSettings, useI18n, useSettings, type MotionPref } from "@/game-engine/settings";
import { AGE_GROUPS, type AgeGroup } from "@/game-engine/types";
import { speakParts, unlockAudio } from "@/game-engine/audio";
import { VOICES, type VoiceGender } from "@/voice/catalog";
import { LANG_MODES } from "@/i18n/lang";
import { talk } from "@/voice/speech";
import { NameRecorder } from "./NameRecorder";
import { UnlockSheet } from "./UnlockSheet";
import { usePremium } from "@/services/premium/premium";

function ageLabel(a: AgeGroup) {
  return a === 5 ? "5+ tuổi" : `${a} tuổi`;
}

function fmtMinutes(secs: number) {
  if (secs < 60) return `${secs} giây`;
  return `${Math.round(secs / 60)} phút`;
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
export function SettingsSheet({ onClose }: { onClose: () => void }) {
  const s = useSettings();
  const { t } = useI18n();
  const progress = useProgress(s.child.id);
  const [confirmReset, setConfirmReset] = useState(false);
  const [unlock, setUnlock] = useState(false);
  const premium = usePremium();

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/40 sm:items-center" role="dialog" aria-modal aria-label="Cài đặt cho bố mẹ">
      <div className="max-h-[92dvh] w-full max-w-xl overflow-y-auto rounded-t-3xl bg-white p-6 font-sans shadow-2xl sm:rounded-3xl">
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-800">Cài đặt cho bố mẹ</h2>
          <button type="button" onClick={onClose} className="min-h-11 rounded-full bg-slate-100 px-4 font-bold text-slate-700">
            Xong
          </button>
        </div>

        <Row label="Gói Thế giới đầy đủ">
          {premium?.unlocked ? (
            <span className="font-semibold text-emerald-700">✓ Đã mở khóa</span>
          ) : (
            <Chip active={false} onClick={() => setUnlock(true)}>
              Xem / nhập mã
            </Chip>
          )}
        </Row>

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

        <Row label="Độ tuổi (điều chỉnh độ khó)">
          {AGE_GROUPS.map((a) => (
            <Chip key={a} active={s.child.age === a} onClick={() => updateSettings({ child: { age: a } })}>
              {ageLabel(a)}
            </Chip>
          ))}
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
          <h3 className="mb-2 font-semibold text-slate-700">Bé đã chơi (lưu trên máy này)</h3>
          <ul className="grid gap-1 text-sm text-slate-600">
            {GAMES.map((g) => {
              const p = progress[g.id];
              return (
                <li key={g.id} className="flex justify-between rounded-lg bg-slate-50 px-3 py-2">
                  <span>
                    {g.icon} {g.title}
                  </span>
                  <span>
                    {p ? `${p.plays} lần · xong ${p.completions} · ${fmtMinutes(p.activeSeconds)}` : "Chưa chơi"}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>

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
        <p className="pt-4 text-xs text-slate-400">
          Đăng nhập phụ huynh, quản lý gia đình và giới hạn thời gian chơi sẽ có ở phiên bản sau. Hiện tại mọi dữ liệu chỉ
          lưu trên máy này.
        </p>
      </div>
      {unlock && <UnlockSheet onClose={() => setUnlock(false)} />}
    </div>
  );
}
