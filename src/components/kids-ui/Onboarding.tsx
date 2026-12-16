"use client";

import { useState } from "react";
import { updateSettings, useSettings } from "@/game-engine/settings";
import { AGE_GROUPS, type AgeGroup } from "@/game-engine/types";
import { playSfx, speakParts, unlockAudio } from "@/game-engine/audio";
import { LANG_MODES } from "@/i18n/lang";
import { VOICES, type VoiceGender } from "@/voice/catalog";
import { knownNickname } from "@/voice/names";
import { greetingParts } from "@/voice/greeting";
import { talk } from "@/voice/speech";
import { Mascot } from "./Mascot";
import { VoiceStatus } from "./VoiceStatus";
import { BirthPicker } from "./BirthPicker";

/** A few recorded nicknames to tap instead of typing. */
const SUGGESTED = ["Bé", "Bin", "Bống", "Chip", "Mít", "Na", "Su", "Tôm"];

const AGE_LABEL: Record<AgeGroup, string> = { 2: "2 tuổi", 3: "3 tuổi", 4: "4 tuổi", 5: "5+ tuổi" };

function Choice({ active, onClick, children }: { active: boolean; onClick(): void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`min-h-12 rounded-2xl border-2 px-4 py-2 text-base font-bold ${
        active ? "border-amber-400 bg-amber-50 text-slate-800" : "border-slate-200 bg-white text-slate-600"
      }`}
    >
      {children}
    </button>
  );
}

/**
 * First-run setup for a parent, in three short steps (about 30 seconds): the
 * child's name, age and language. Everything stays on this device. Shown once;
 * all of it can be changed later in the parents' settings.
 */
export function Onboarding() {
  const s = useSettings();
  const [step, setStep] = useState(0);
  const known = knownNickname(s.child.nickname);
  const steps = 3;

  const sample = (mode = s.language) => {
    unlockAudio();
    void speakParts(talk(mode).sample);
  };

  const finish = () => {
    unlockAudio();
    playSfx("tada");
    updateSettings({ onboarded: true, child: { nickname: s.child.nickname.trim() || "Bé" } });
    void speakParts(greetingParts(s.child.nickname.trim() || "Bé", null, s.language));
  };

  return (
    <div className="flex min-h-dvh items-center justify-center bg-[radial-gradient(circle_at_20%_0%,#FFF1C9_0,transparent_45%),radial-gradient(circle_at_100%_30%,#DDEBFF_0,transparent_40%),linear-gradient(#FFF8EE,#FDEFF6)] p-4">
      <div className="flex w-full max-w-lg flex-col gap-5 rounded-3xl bg-white p-6 font-sans shadow-xl" role="dialog" aria-label="Chuẩn bị cho bé">
        <div className="flex items-center gap-3">
          <Mascot size={64} className="h-16 w-16 shrink-0" />
          <div>
            <p className="text-lg font-extrabold text-slate-800">Chào bố mẹ!</p>
            <p className="text-sm text-slate-500">Mình chuẩn bị cho bé trong 30 giây nhé.</p>
          </div>
          <span className="ml-auto flex gap-1" aria-label={`Bước ${step + 1} trên ${steps}`}>
            {Array.from({ length: steps }, (_, i) => (
              <span key={i} className={`h-2.5 w-2.5 rounded-full ${i <= step ? "bg-amber-400" : "bg-slate-200"}`} />
            ))}
          </span>
        </div>

        {step === 0 && (
          <section className="flex flex-col gap-3">
            <label htmlFor="ob-name" className="font-bold text-slate-700">
              Gấu Nhỏ nên gọi bé là gì?
            </label>
            <input
              id="ob-name"
              value={s.child.nickname}
              maxLength={20}
              onChange={(e) => updateSettings({ child: { nickname: e.target.value } })}
              className="min-h-12 rounded-2xl border-2 border-slate-200 px-4 text-lg"
              autoComplete="off"
            />
            <div className="flex flex-wrap gap-2">
              {SUGGESTED.map((n) => (
                <Choice key={n} active={s.child.nickname === n} onClick={() => updateSettings({ child: { nickname: n } })}>
                  {n}
                </Choice>
              ))}
            </div>
            <p className="text-sm text-slate-500">
              {known
                ? `Gấu Nhỏ sẽ gọi tên "${known}" bằng giọng nói.`
                : "Tên này chưa có sẵn giọng đọc. Bố mẹ có thể tự ghi âm tên bé trong phần Cài đặt sau."}
            </p>
          </section>
        )}

        {step === 1 && (
          <section className="flex flex-col gap-3">
            <p className="font-bold text-slate-700">Bé bao nhiêu tuổi?</p>
            <div className="grid grid-cols-2 gap-2">
              {AGE_GROUPS.map((a) => (
                <Choice key={a} active={s.child.age === a} onClick={() => updateSettings({ child: { age: a, birth: null } })}>
                  {AGE_LABEL[a]}
                </Choice>
              ))}
            </div>
            <p className="text-sm font-semibold text-slate-600">Hoặc chọn tháng/năm sinh để tuổi tự lên khi bé lớn:</p>
            <BirthPicker key={s.child.birth ? `${s.child.birth.year}-${s.child.birth.month}` : "none"} birth={s.child.birth} />
            <p className="text-sm text-slate-500">Độ khó của mọi trò chơi tự điều chỉnh theo tuổi. Bé vẫn chơi được mọi trò.</p>
          </section>
        )}

        {step === 2 && (
          <section className="flex flex-col gap-3">
            <p className="font-bold text-slate-700">Bé học bằng tiếng gì?</p>
            <div className="flex flex-col gap-2">
              {LANG_MODES.map((m) => (
                <Choice
                  key={m.id}
                  active={s.language === m.id}
                  onClick={() => {
                    updateSettings({ language: m.id });
                    sample(m.id);
                  }}
                >
                  <span className="block">{m.label}</span>
                  <span className="block text-sm font-normal text-slate-500">{m.hint}</span>
                </Choice>
              ))}
            </div>
            <p className="font-bold text-slate-700">Giọng đọc</p>
            <div className="flex flex-wrap gap-2">
              {(Object.keys(VOICES) as VoiceGender[]).map((g) => (
                <Choice
                  key={g}
                  active={s.voiceGender === g}
                  onClick={() => {
                    updateSettings({ voiceGender: g, voice: true });
                    sample();
                  }}
                >
                  {VOICES[g].label}
                </Choice>
              ))}
              <Choice active={false} onClick={() => sample()}>
                🔈 Nghe thử
              </Choice>
            </div>
            <VoiceStatus />
          </section>
        )}

        <p className="text-xs text-slate-400">
          Mọi thông tin chỉ lưu trên máy này. Không quảng cáo, không đường link ra ngoài.{" "}
          <a href="/privacy" target="_blank" className="underline">
            Chính sách riêng tư
          </a>
        </p>

        <div className="flex gap-2">
          {step > 0 && (
            <button type="button" onClick={() => setStep(step - 1)} className="min-h-12 rounded-full bg-slate-100 px-5 font-bold text-slate-600">
              Quay lại
            </button>
          )}
          <button
            type="button"
            onClick={() => (step < steps - 1 ? setStep(step + 1) : finish())}
            className="min-h-12 flex-1 rounded-full bg-amber-400 px-5 text-lg font-extrabold text-slate-800 shadow"
          >
            {step < steps - 1 ? "Tiếp" : "Bắt đầu chơi"}
          </button>
        </div>
      </div>
    </div>
  );
}
