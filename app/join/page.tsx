import type { Metadata } from "next";
import { headers } from "next/headers";
import { fetchBetaDownloadUrl, fetchLatestRelease } from "@/lib/github";
import { getDict } from "@/lib/i18n/dict";
import type { Lang } from "@/lib/i18n/types";
import { withDownloadUtm } from "@/lib/utils";
import Footer from "@/components/layout/Footer";
import JoinRoom from "@/components/sections/JoinRoom";

const TITLE = "Join a Skin Picker room";
const DESCRIPTION =
  "Match your skins with your friends in champ select, from the ones you already own. Free League of Legends app for Windows.";

// L'app partage ce lien dans une conversation : c'est l'apercu de Discord qui
// compte ici, pas les moteurs de recherche.
export const metadata: Metadata = {
  title: `${TITLE} | LoL Skin Picker`,
  description: DESCRIPTION,
  robots: { index: false },
  alternates: { canonical: "/join" },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    type: "website",
    images: "/opengraph-image",
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
  },
};

export default async function JoinPage() {
  // Le lien est le meme pour tout le monde : la langue vient du navigateur.
  const accepted = (await headers()).get("accept-language") ?? "";
  const lang: Lang = /^fr\b/i.test(accepted) ? "fr" : "en";
  const [stable, betaUrl] = await Promise.all([
    fetchLatestRelease(),
    fetchBetaDownloadUrl(),
  ]);

  return (
    <>
      <JoinRoom
        lang={lang}
        stableUrl={withDownloadUtm(stable.downloadUrl ?? stable.htmlUrl, "join")}
        betaUrl={withDownloadUtm(betaUrl, "join")}
      />
      <Footer dict={getDict(lang)} lang={lang} />
    </>
  );
}
