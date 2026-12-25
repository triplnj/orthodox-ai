"use client";

import { useEffect, useId, useState } from "react";
import { usePathname } from "next/navigation";
import { useLanguage, tr } from "@/components/layout/LanguageSwitch";

// Keep the survey out of the page layout until the authenticated feedback endpoint
// confirms that the user has not already responded.
const DISMISS_KEY = "orthodoxai-feedback-dismissed-session";

export function ActivationSurvey() {
  const formId = useId();
  const language = useLanguage();
  const pathname = usePathname();
  const [reason, setReason] = useState("");
  const [feature, setFeature] = useState("");
  const [suggestion, setSuggestion] = useState("");
  const [done, setDone] = useState(false);
  const [ready, setReady] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let mounted = true;
    if (pathname !== "/dashboard" || window.sessionStorage.getItem(DISMISS_KEY) === "1") return;
    fetch("/api/activation-feedback", { cache: "no-store" })
      .then(response => {
        if (!response.ok) throw new Error("unavailable");
        return response.json();
      })
      .then(data => {
        if (mounted) {
          setDone(Boolean(data.feedback));
          setReady(Boolean(data.eligible));
        }
      })
      .catch(() => { if (mounted) setReady(false); });
    return () => { mounted = false; };
  }, [pathname]);

  if (!ready || done) return null;

  function dismiss() {
    window.sessionStorage.setItem(DISMISS_KEY, "1");
    setDone(true);
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!reason || !feature || saving) return;
    setError("");
    setSaving(true);
    try {
      const response = await fetch("/api/activation-feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reason, feature, suggestion }),
      });
      if (!response.ok) throw new Error("Submission failed");
      setDone(true);
    } catch {
      setError(tr(language,"Feedback could not be submitted. Please try again.","Rückmeldung konnte nicht gesendet werden. Bitte versuche es erneut."));
    } finally {
      setSaving(false);
    }
  }

  return (
    <section id="activation-survey" aria-labelledby="activation-survey-title"
      className="mx-auto w-full max-w-6xl px-4 pt-3 sm:px-6">
      <div className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-gray-950 shadow-sm sm:px-5">
        <div className="flex flex-wrap items-center gap-3 sm:flex-nowrap">
          <div className="min-w-0 flex-1">
            <h2 id="activation-survey-title" className="text-sm font-semibold sm:text-base">{tr(language,"Help us improve OrthodoxAI","Hilf mit, OrthodoxAI zu verbessern")}</h2>
            <p className="mt-1 text-xs leading-5 text-gray-600 sm:text-sm">{tr(language,"Welcome back. Could you tell us what made it difficult to return? This takes less than a minute.","Willkommen zurück. Was hat dich daran gehindert, öfter vorbeizuschauen? Das dauert weniger als eine Minute.")}</p>
          </div>
          <button type="button" aria-expanded={expanded} aria-controls={formId}
            onClick={() => setExpanded(value => !value)}
            className="min-h-10 shrink-0 rounded-lg bg-gray-950 px-4 py-2 text-sm font-semibold text-white hover:bg-gray-800">
            {expanded ? tr(language,"Close form","Formular schließen") : tr(language,"Share feedback","Rückmeldung geben")}
          </button>
          <button type="button" onClick={dismiss} aria-label={tr(language,"Dismiss feedback invitation","Einladung zur Rückmeldung schließen")}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50">
            <span aria-hidden="true">×</span>
          </button>
        </div>
        {expanded && (
          <form id={formId} className="mt-4 space-y-4 border-t border-gray-100 pt-4" onSubmit={submit}>
            <p className="text-xs text-gray-600">{tr(language,"Optional feedback. Do not include private spiritual or confession details.","Die Rückmeldung ist freiwillig. Bitte keine vertraulichen geistlichen oder Beichtinhalte angeben.")}</p>
            <div>
              <label htmlFor="feedback-reason" className="block text-sm font-semibold">{tr(language,"What is the main reason you stopped using OrthodoxAI?","Warum hast du OrthodoxAI zuletzt nicht genutzt?")}</label>
              <select id="feedback-reason" value={reason} onChange={event => setReason(event.target.value)}
                required className="mt-2 w-full rounded-lg border border-gray-300 bg-white p-3 text-gray-950">
                <option value="">{tr(language,"Select an answer","Antwort auswählen")}</option>
                <option value="not_using">{tr(language,"I did not get around to exploring it","Ich bin noch nicht dazu gekommen, es auszuprobieren")}</option>
                <option value="price">{tr(language,"The subscription price does not fit my budget","Das Abonnement passt nicht zu meinem Budget")}</option>
                <option value="unclear_value">{tr(language,"I was not sure what Full Access would add","Ich wusste nicht, welche Vorteile der Vollzugang bietet")}</option>
                <option value="answer_quality">{tr(language,"I need more reliable or useful answers","Ich brauche zuverlässigere oder hilfreichere Antworten")}</option>
                <option value="forgot">{tr(language,"I simply forgot to come back","Ich habe einfach vergessen, wiederzukommen")}</option>
                <option value="hard_to_start">{tr(language,"It was difficult to know where to begin","Mir war nicht klar, womit ich beginnen sollte")}</option>
                <option value="not_relevant">{tr(language,"I could not find content relevant to me","Ich habe keine für mich passenden Inhalte gefunden")}</option>
                <option value="other">{tr(language,"Other (including payment difficulties)","Sonstiges (auch Zahlungsschwierigkeiten)")}</option>
              </select>
            </div>
            <div>
              <label htmlFor="feedback-feature" className="block text-sm font-semibold">{tr(language,"Which feature would you most like to use?","Welche Funktion möchtest du am liebsten nutzen?")}</label>
              <select id="feedback-feature" value={feature} onChange={event => setFeature(event.target.value)}
                required className="mt-2 w-full rounded-lg border border-gray-300 bg-white p-3 text-gray-950">
                <option value="">{tr(language,"Select an answer","Antwort auswählen")}</option>
                <option value="patristics">{tr(language,"Church Fathers and Patristics","Kirchenväter und Patristik")}</option>
                <option value="chat">{tr(language,"AI Chat","KI-Chat")}</option>
                <option value="journal">{tr(language,"Spiritual Journal","Geistliches Tagebuch")}</option>
                <option value="confession">{tr(language,"Confession Preparation","Beichtvorbereitung")}</option>
                <option value="prayer">{tr(language,"Prayer and Scripture tools","Gebete und Heilige Schrift")}</option>
                <option value="other">{tr(language,"Other","Sonstiges")}</option>
              </select>
            </div>
            <div>
              <label htmlFor="feedback-suggestion" className="block text-sm font-semibold">{tr(language,"What should we improve? (optional)","Was sollen wir verbessern? (freiwillig)")}</label>
              <textarea id="feedback-suggestion" maxLength={500} value={suggestion}
                onChange={event => setSuggestion(event.target.value)} rows={3}
                className="mt-2 w-full rounded-lg border border-gray-300 p-3 text-gray-950" />
            </div>
            {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
            <button type="submit" disabled={saving || !reason || !feature}
              className="min-h-10 rounded-lg bg-gray-950 px-5 py-2 text-sm font-semibold text-white hover:bg-gray-800 disabled:opacity-50">
              {saving ? tr(language,"Submitting...","Wird gesendet …") : tr(language,"Send feedback","Rückmeldung senden")}
            </button>
          </form>
        )}
      </div>
    </section>
  );
}
