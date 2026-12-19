import { useEffect, useState, type FormEvent } from "react";
import { Navigate } from "react-router-dom";
import { Container } from "../../components/ui";
import PageLoader from "../../components/PageLoader";
import Field from "../../components/admin/Field";
import { getEducation, saveEducation, type EducationForm } from "../../lib/adminEducation";
import { describeFailure } from "../../lib/adminProjects";

type LoadState =
  | { kind: "loading" }
  | { kind: "ready" }
  | { kind: "signedOut" }
  | { kind: "error"; message: string };

type Status =
  | { kind: "idle" }
  | { kind: "saving" }
  | { kind: "saved" }
  | { kind: "error"; message: string };

const EMPTY: EducationForm = { intro: "", teaching: "", subjects: "", interests: "", edtechIntro: "" };

const sectionClass = "space-y-5 border border-line bg-surface/40 p-6";

export default function AdminEducation() {
  const [load, setLoad] = useState<LoadState>({ kind: "loading" });
  const [form, setForm] = useState<EducationForm>(EMPTY);
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  useEffect(() => {
    let active = true;
    void getEducation().then((result) => {
      if (!active) return;
      if (result.ok) {
        setForm(result.data);
        setLoad({ kind: "ready" });
      } else if (result.status === 401) {
        setLoad({ kind: "signedOut" });
      } else {
        setLoad({ kind: "error", message: describeFailure(result.status, result.message) });
      }
    });
    return () => {
      active = false;
    };
  }, []);

  function update<K extends keyof EducationForm>(key: K, value: string) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function onSave(event: FormEvent) {
    event.preventDefault();
    setStatus({ kind: "saving" });
    const result = await saveEducation(form);
    if (result.ok) {
      setStatus({ kind: "saved" });
    } else {
      setStatus({ kind: "error", message: describeFailure(result.status, result.message) });
    }
  }

  if (load.kind === "loading") return <PageLoader />;
  if (load.kind === "signedOut") return <Navigate to="/admin/login" replace />;
  if (load.kind === "error") {
    return (
      <Container className="max-w-3xl py-16 sm:py-24">
        <h1 className="text-4xl">Education page</h1>
        <p className="mt-6 border border-dashed border-gold-deep p-4 text-sm text-mist">{load.message}</p>
      </Container>
    );
  }

  return (
    <Container className="max-w-3xl py-12 sm:py-20">
      <p className="text-xs uppercase tracking-[0.25em] text-gold">Admin</p>
      <h1 className="mt-4 text-4xl sm:text-5xl">Education page</h1>
      <p className="mt-4 text-sm leading-relaxed text-mist">
        The text on the Education page. A section is hidden on the website when its box is empty. The
        project cards at the bottom come from your Projects list.
      </p>

      <form onSubmit={(e) => void onSave(e)} aria-label="Education page" className="mt-8 space-y-8">
        <section className={sectionClass}>
          <h2 className="text-2xl">Top of the page</h2>
          <Field
            id="education-intro"
            label="Introduction"
            hint="Shown under the page title. Up to 400 characters."
            multiline
            rows={3}
            value={form.intro}
            maxLength={400}
            onChange={(v) => update("intro", v)}
          />
        </section>

        <section className={sectionClass}>
          <h2 className="text-2xl">Teaching background</h2>
          <Field
            id="education-teaching"
            label="Teaching background"
            hint="Separate paragraphs with a blank line. Write only what is true: schools, levels and years you can confirm."
            multiline
            rows={8}
            value={form.teaching}
            maxLength={4000}
            onChange={(v) => update("teaching", v)}
          />
          <Field
            id="education-subjects"
            label="Subjects taught"
            hint="One subject per line, up to 20. They show as small tags. Leave empty to hide them."
            multiline
            rows={5}
            value={form.subjects}
            maxLength={4000}
            onChange={(v) => update("subjects", v)}
          />
        </section>

        <section className={sectionClass}>
          <h2 className="text-2xl">Educational interests</h2>
          <Field
            id="education-interests"
            label="Interests"
            hint="One per line, up to 12, each up to 80 characters. They show as numbered cards."
            multiline
            rows={7}
            value={form.interests}
            maxLength={4000}
            onChange={(v) => update("interests", v)}
          />
        </section>

        <section className={sectionClass}>
          <h2 className="text-2xl">Education technology</h2>
          <Field
            id="education-edtech"
            label="Introduction to the project cards"
            hint="Shown above your education projects. Up to 400 characters."
            multiline
            rows={3}
            value={form.edtechIntro}
            maxLength={400}
            onChange={(v) => update("edtechIntro", v)}
          />
        </section>

        <div className="flex flex-wrap items-center gap-4">
          <button
            type="submit"
            disabled={status.kind === "saving"}
            className="bg-gold px-6 py-3 text-sm font-medium tracking-wide text-canvas transition-colors duration-300 hover:bg-ivory disabled:cursor-not-allowed disabled:opacity-60"
          >
            {status.kind === "saving" ? "Saving…" : "Save"}
          </button>
          <p role="status" className="text-sm text-gold">
            {status.kind === "saved" && "Saved. The public site updates within a minute or two."}
            {status.kind === "error" && status.message}
          </p>
        </div>
      </form>
    </Container>
  );
}