import { useState } from "react";
import { ExternalLink, ListChecks } from "lucide-react";
import { Button } from "@/components/ui/button";
import { resolveSurvey, SURVEY_PROVIDERS, type Survey } from "@/lib/surveys";

export function SurveyEmbed({ survey }: { survey: Survey }) {
  const [loaded, setLoaded] = useState(false);
  const { url, embedUrl } = resolveSurvey(survey.url, survey.provider);
  return (
    <div className="mt-4 min-w-0 space-y-3">
      {survey.description && (
        <p className="whitespace-pre-line text-sm leading-relaxed">{survey.description}</p>
      )}
      {loaded && embedUrl ? (
        <iframe
          src={embedUrl}
          title={survey.title}
          className="h-[640px] w-full rounded-md border border-border bg-background"
          sandbox="allow-scripts allow-forms allow-same-origin allow-popups allow-popups-to-escape-sandbox"
          referrerPolicy="no-referrer"
          loading="lazy"
        />
      ) : embedUrl ? (
        <div className="border-y border-ink/15 py-5">
          <p className="mb-3 text-xs text-ink-soft">
            Beim Laden wird eine Verbindung zu {SURVEY_PROVIDERS[survey.provider]} hergestellt.
          </p>
          <Button type="button" onClick={() => setLoaded(true)}>
            <ListChecks /> Umfrage laden
          </Button>
        </div>
      ) : null}
      <Button
        asChild
        variant="link"
        className="h-auto max-w-full justify-start whitespace-normal p-0 text-ink"
      >
        <a href={url} target="_blank" rel="noopener noreferrer">
          <ExternalLink /> Bei {SURVEY_PROVIDERS[survey.provider]} öffnen
        </a>
      </Button>
    </div>
  );
}
