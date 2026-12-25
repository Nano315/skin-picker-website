"use client";

/**
 * Lien d'invitation d'une room, `/join#CODE`, partage par l'app.
 *
 * La page ouvre l'app dans la room, ou la fait installer. Le code est apres le
 * `#` : il ne quitte pas le navigateur. `?beta` designe l'app beta, dont les
 * rooms sont sur un autre serveur.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Download } from "lucide-react";
import type { Lang } from "@/lib/i18n/types";
import GlassCard from "@/components/ui/GlassCard";
import Logo from "@/components/ui/Logo";

/** Alphabet du serveur de rooms : sans I, O, 0 ni 1. */
const ROOM_CODE = /^[A-HJ-NP-Z2-9]{8}$/;

const TEXTS = {
  en: {
    title: "Join your friend's room",
    intro:
      "Skin Picker matches your team's skins in champ select, from the ones you already own.",
    join: "Join the room",
    help: "Nothing happens? Let your browser open Skin Picker, or paste this code in its Premade tab:",
    copy: "Copy",
    copied: "Copied",
    otherDevice:
      "Skin Picker only runs on Windows, next to League of Legends. Open this link on your PC.",
    brokenTitle: "This invite link is incomplete",
    brokenBody:
      "Ask your friend to send it again, or paste the room code in the app's Premade tab.",
    newTitle: "Don't have Skin Picker yet?",
    steps: [
      {
        title: "Download it and run it",
        body: 'It\'s free. If your browser sets the file aside, choose "Keep". Windows then warns you because the app isn\'t signed: click "More info", then "Run anyway".',
      },
      {
        title: "Open League of Legends",
        body: "Skin Picker finds it on its own.",
      },
      {
        title: "Come back to this page",
        body: 'Click "Join the room" and you\'re in.',
      },
    ],
    download: "Download for Windows",
    safety: "Can it get me banned?",
  },
  fr: {
    title: "On t'attend dans la room",
    intro:
      "Skin Picker assortit les skins de ton équipe en champ select, parmi ceux que tu possèdes déjà.",
    join: "Rejoindre la room",
    help: "Rien ne se passe\u00a0? Laisse ton navigateur ouvrir Skin Picker, ou colle ce code dans son onglet Premade\u00a0:",
    copy: "Copier",
    copied: "Copié",
    otherDevice:
      "Skin Picker ne tourne que sur Windows, à côté de League of Legends. Ouvre ce lien sur ton PC.",
    brokenTitle: "Ce lien d'invitation est incomplet",
    brokenBody:
      "Demande qu'on te le renvoie, ou colle le code de la room dans l'onglet Premade de l'app.",
    newTitle: "Tu n'as pas encore Skin Picker\u00a0?",
    steps: [
      {
        title: "Télécharge-le et lance-le",
        body: "C'est gratuit. Si ton navigateur met le fichier de côté, choisis «\u00a0Conserver\u00a0». Windows affiche ensuite un avertissement parce que l'app n'est pas signée\u00a0: clique sur «\u00a0Informations complémentaires\u00a0», puis sur «\u00a0Exécuter quand même\u00a0».",
      },
      {
        title: "Ouvre League of Legends",
        body: "Skin Picker le trouve tout seul.",
      },
      {
        title: "Reviens sur cette page",
        body: "Clique sur «\u00a0Rejoindre la room\u00a0» et c'est bon.",
      },
    ],
    download: "Télécharger pour Windows",
    safety: "Est-ce que je risque un ban\u00a0?",
  },
};

type Invite = { code: string | null; beta: boolean; windows: boolean };

export default function JoinRoom({
  lang,
  stableUrl,
  betaUrl,
}: {
  lang: Lang;
  stableUrl: string;
  betaUrl: string;
}) {
  const t = TEXTS[lang];
  const frame = useRef<HTMLIFrameElement>(null);
  // Vide jusqu'a la lecture de l'adresse : le serveur ne connait pas le code.
  const [invite, setInvite] = useState<Invite | null>(null);
  const [copied, setCopied] = useState(false);

  const openApp = useCallback(({ code, beta }: Invite) => {
    if (!frame.current) return;
    const scheme = beta ? "skinpicker-beta" : "skinpicker";
    frame.current.src = `${scheme}://join/${code}`;
  }, []);

  useEffect(() => {
    const read = () => {
      const code = window.location.hash.slice(1).toUpperCase();
      const next = {
        code: ROOM_CODE.test(code) ? code : null,
        beta: new URLSearchParams(window.location.search).has("beta"),
        windows: /Windows/.test(navigator.userAgent),
      };
      setInvite(next);
      setCopied(false);
      if (next.code && next.windows) openApp(next);
    };
    read();
    // Deuxieme invitation ouverte dans le meme onglet : seul le code change.
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, [openApp]);

  const copy = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
    } catch {
      // Presse-papiers refuse : le code reste a l'ecran, a selectionner.
    }
  };

  const broken = invite !== null && !invite.code;
  const otherDevice = invite !== null && !invite.windows;

  return (
    <section lang={lang} className="mx-auto max-w-xl px-6 pt-12 sm:pt-16">
      {/* Sans l'app, Firefox remplacerait toute la page par une erreur. */}
      <iframe ref={frame} hidden title="Skin Picker" />

      <Link
        href={lang === "fr" ? "/fr" : "/"}
        className="inline-flex items-center gap-2 text-sm font-semibold tracking-tight"
      >
        <Logo className="h-7 w-7" />
        <span>Skin Picker</span>
      </Link>

      <h1 className="mt-8 text-balance text-4xl font-bold tracking-tight sm:text-5xl">
        {broken ? t.brokenTitle : t.title}
      </h1>
      <p className="mt-4 text-pretty text-lg leading-relaxed text-ink/85">
        {broken ? t.brokenBody : t.intro}
      </p>

      {!broken && otherDevice && (
        <p className="mt-6 rounded-2xl border border-accent/20 bg-accent/[0.04] p-5 text-ink">
          {t.otherDevice}
        </p>
      )}

      {!broken && !otherDevice && (
        <button
          type="button"
          disabled={!invite}
          onClick={() => invite && openApp(invite)}
          className="shine mt-8 inline-flex w-full items-center justify-center rounded-full bg-gradient-to-b from-accent-strong to-accent px-7 py-4 text-base font-semibold text-white shadow-accent-glow ring-1 ring-white/20 transition-shadow hover:shadow-[0_15px_60px_-8px_rgba(168,85,247,0.75)] sm:w-auto"
        >
          {t.join}
        </button>
      )}

      {invite?.code && !otherDevice && (
        <div className="mt-6 text-sm leading-relaxed text-muted">
          <p>{t.help}</p>
          <p className="mt-2 flex items-center gap-3">
            <code className="select-all rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 font-mono text-base tracking-widest text-ink">
              {invite.code}
            </code>
            <button
              type="button"
              onClick={() => invite.code && copy(invite.code)}
              className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium text-ink/90 transition-colors hover:border-white/20 hover:bg-white/10"
            >
              <span aria-live="polite">{copied ? t.copied : t.copy}</span>
            </button>
          </p>
        </div>
      )}

      {!otherDevice && (
        <GlassCard hover={false} className="mt-12">
          <h2 className="text-xl font-semibold tracking-tight">{t.newTitle}</h2>
          <ol className="mt-5 space-y-5">
            {t.steps.map((step, i) => (
              <li key={step.title} className="flex gap-4">
                <span
                  aria-hidden
                  className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-accent/20 text-sm font-semibold text-accent-strong"
                >
                  {i + 1}
                </span>
                <div className="min-w-0">
                  <h3 className="font-semibold">{step.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-muted">
                    {step.body}
                  </p>
                  {i === 0 && (
                    <a
                      href={invite?.beta ? betaUrl : stableUrl}
                      className="mt-3 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-5 py-2.5 text-sm font-semibold text-ink transition-colors hover:border-white/20 hover:bg-white/10"
                    >
                      <Download className="h-4 w-4" aria-hidden />
                      {t.download}
                    </a>
                  )}
                </div>
              </li>
            ))}
          </ol>
          <p className="mt-6 text-sm">
            <Link
              href={lang === "fr" ? "/fr/safety" : "/safety"}
              className="inline-block py-1 text-accent-strong underline decoration-accent/40 underline-offset-2 hover:text-ink"
            >
              {t.safety}
            </Link>
          </p>
        </GlassCard>
      )}
    </section>
  );
}
