import Link from "next/link";

/** Email shown on the legal pages. Leave empty until the owner chooses one. */
export const CONTACT_EMAIL = "";
export const UPDATED = "15/12/2026";

export interface LegalSection {
  title: string;
  body: React.ReactNode;
}

/** A plain, readable page for parents (privacy policy, terms). */
export function LegalPage({ title, intro, sections, en }: { title: string; intro: string; sections: LegalSection[]; en: { title: string; sections: LegalSection[] } }) {
  return (
    <main className="mx-auto max-w-2xl px-5 py-8 font-sans text-slate-700">
      <Link href="/" className="text-sm font-bold text-sky-700">
        ← Về trang chính
      </Link>
      <h1 className="mt-4 text-3xl font-extrabold text-slate-800">{title}</h1>
      <p className="mt-1 text-sm text-slate-500">Cập nhật ngày {UPDATED}</p>
      <p className="mt-4 leading-relaxed">{intro}</p>
      <Sections sections={sections} />
      {CONTACT_EMAIL && (
        <p className="mt-6 leading-relaxed">
          Liên hệ: <a className="font-bold text-sky-700" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
        </p>
      )}
      <hr className="my-10 border-slate-200" />
      <section lang="en">
        <h2 className="text-2xl font-extrabold text-slate-800">{en.title}</h2>
        <Sections sections={en.sections} />
        {CONTACT_EMAIL && (
          <p className="mt-6 leading-relaxed">
            Contact: <a className="font-bold text-sky-700" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
          </p>
        )}
      </section>
    </main>
  );
}

function Sections({ sections }: { sections: LegalSection[] }) {
  return sections.map((s) => (
    <section key={s.title} className="mt-6">
      <h3 className="text-lg font-bold text-slate-800">{s.title}</h3>
      <div className="mt-2 space-y-2 leading-relaxed [&_li]:ml-5 [&_li]:list-disc">{s.body}</div>
    </section>
  ));
}
