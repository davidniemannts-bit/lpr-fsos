import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Inbox, MessageCircle, Send } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { BoardHeader } from "@/components/board/BoardHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/nachrichten")({
  head: () => ({
    meta: [{ title: "Nachrichten · LPR Friedensschule" }, { name: "description", content: "Interner Posteingang und Mitarbeitenden-Chat des LPR." }, { property: "og:title", content: "Nachrichten · LPR Friedensschule" }, { property: "og:description", content: "Private Nachrichten und gemeinsamer Mitarbeitenden-Chat." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex" }],
  }),
  component: MessagesPage,
});

type Mode = "inbox" | "staff";
type Profile = { id: string; username: string | null; display_name: string };
type InboxMessage = {
  id: string;
  sender_id: string;
  recipient_id: string;
  subject: string;
  body: string;
  read_at: string | null;
  created_at: string;
};
type StaffMessage = { id: string; sender_id: string; body: string; created_at: string };

function MessagesPage() {
  const { user, isLpr, features, ready } = useAuth();
  const [mode, setMode] = useState<Mode>("inbox");
  const [recipient, setRecipient] = useState("");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [chatBody, setChatBody] = useState("");
  const qc = useQueryClient();

  const people = useQuery({
    queryKey: ["internal-directory"],
    enabled: Boolean(user && isLpr && (features.inbox || features.staff)),
    queryFn: async () => {
      const { data, error } = await supabase.rpc("get_internal_directory");
      if (error) throw error;
      return (data ?? []).map((p) => ({
        id: p.user_id,
        username: p.username,
        display_name: p.display_name,
      })) as Profile[];
    },
  });
  const myAddress = useMemo(() => {
    const me = people.data?.find((p) => p.id === user?.id);
    return me?.username
      ? `${me.username.toLowerCase()}@lpr-friedensschule.app`
      : "Adresse wird geladen …";
  }, [people.data, user?.id]);
  const inbox = useQuery({
    queryKey: ["internal-inbox", user?.id],
    enabled: Boolean(user && isLpr && features.inbox),
    refetchInterval: 10000,
    queryFn: async () => {
      if (!user) return [];
      const { data, error } = await supabase
        .from("inbox_messages")
        .select("*")
        .or(`sender_id.eq.${user.id},recipient_id.eq.${user.id}`)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as InboxMessage[];
    },
  });
  const staff = useQuery({
    queryKey: ["staff-chat"],
    enabled: Boolean(user && isLpr && features.staff),
    refetchInterval: 5000,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("staff_chat_messages")
        .select("*")
        .order("created_at", { ascending: true })
        .limit(200);
      if (error) throw error;
      return (data ?? []) as StaffMessage[];
    },
  });
  const sendInbox = useMutation({
    mutationFn: async () => {
      if (!user || !features.inbox) throw new Error("Der Posteingang ist für dein Konto ausgeschaltet.");
      const target = people.data?.find(
        (p) =>
          p.username?.toLowerCase() ===
          recipient
            .trim()
            .toLowerCase()
            .replace(/@lpr-friedensschule\.app$/, ""),
      );
      if (!target) throw new Error("Diese interne Adresse wurde nicht gefunden.");
      if (target.id === user.id) throw new Error("Du kannst dir selbst keine Nachricht senden.");
      const { error } = await supabase.from("inbox_messages").insert({
        sender_id: user.id,
        recipient_id: target.id,
        subject: subject.trim(),
        body: body.trim(),
      });
      if (error) throw error;
    },
    onSuccess: () => {
      setRecipient("");
      setSubject("");
      setBody("");
      qc.invalidateQueries({ queryKey: ["internal-inbox"] });
      toast.success("Nachricht gesendet");
    },
    onError: (e: Error) =>
      toast.error("Nachricht konnte nicht gesendet werden", { description: e.message }),
  });
  const sendStaff = useMutation({
    mutationFn: async () => {
      if (!user || !features.staff) throw new Error("Der Chat ist für dein Konto ausgeschaltet.");
      const { error } = await supabase
        .from("staff_chat_messages")
        .insert({ sender_id: user.id, body: chatBody.trim() });
      if (error) throw error;
    },
    onSuccess: () => {
      setChatBody("");
      qc.invalidateQueries({ queryKey: ["staff-chat"] });
    },
    onError: (e: Error) => toast.error("Chat-Nachricht fehlgeschlagen", { description: e.message }),
  });
  const markRead = async (m: InboxMessage) => {
    if (m.recipient_id !== user?.id || m.read_at) return;
    const { error } = await supabase
      .from("inbox_messages")
      .update({ read_at: new Date().toISOString() })
      .eq("id", m.id);
    if (!error) qc.invalidateQueries({ queryKey: ["internal-inbox"] });
  };

  if (!ready) return null;
  if (!isLpr || !user || (!features.inbox && !features.staff))
    return (
      <main className="mx-auto max-w-3xl p-8">
        Dieser Bereich ist nur für bestätigte LPR-Konten zugänglich. <Link to="/">Zurück</Link>
      </main>
    );
  const activeMode = mode === "staff" && features.staff || !features.inbox ? "staff" : "inbox";
  const received = inbox.data?.filter((m) => m.recipient_id === user.id) ?? [];
  const unread = received.filter((m) => !m.read_at).length;

  return (
    <main className="mx-auto max-w-5xl px-3 py-4 sm:px-6 sm:py-8">
      <BoardHeader title="Nachrichten" subtitle="Interner Posteingang · Mitarbeitenden-Chat" />
      <section className="board-frame mt-5 px-4 pb-8 pt-7 sm:px-8">
        <Link
          to="/"
          className="inline-flex items-center gap-1 rounded-full bg-note-paper px-3 py-1 text-sm font-bold text-ink shadow-sm"
        >
          <ArrowLeft className="size-4" /> Zum Brett
        </Link>
        <div className="mt-5 flex flex-wrap gap-2">
          {features.inbox && <Button
            variant={activeMode === "inbox" ? "default" : "secondary"}
            onClick={() => setMode("inbox")}
          >
            <Inbox className="mr-2 size-4" />
            Posteingang {unread > 0 && `(${unread})`}
          </Button>}
          {features.staff && (
            <Button
              variant={activeMode === "staff" ? "default" : "secondary"}
              onClick={() => setMode("staff")}
            >
              <MessageCircle className="mr-2 size-4" />
              Mitarbeitenden-Chat
            </Button>
          )}
        </div>
        {activeMode === "inbox" ? (
          <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(280px,0.8fr)]">
            <div>
              <h1 className="font-hand text-4xl text-ink">Dein Posteingang</h1>
              <p className="mt-1 text-sm text-muted-foreground">
                Deine interne Adresse: <strong>{myAddress}</strong>
              </p>
              <div className="mt-4 space-y-3">
                {inbox.isLoading && <p>Lade Nachrichten …</p>}
                {inbox.data?.length === 0 && (
                  <p className="rounded-lg bg-note-paper p-5 text-ink">
                    Noch keine Nachrichten vorhanden.
                  </p>
                )}
                {inbox.data?.map((m) => {
                  const incoming = m.recipient_id === user.id;
                  const other = people.data?.find(
                    (p) => p.id === (incoming ? m.sender_id : m.recipient_id),
                  );
                  return (
                    <article
                      key={m.id}
                      onMouseEnter={() => void markRead(m)}
                      onClick={() => void markRead(m)}
                      className={cn(
                        "rounded-lg border bg-card p-4 text-card-foreground shadow-sm",
                        incoming && !m.read_at && "border-primary",
                      )}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <strong>
                          {incoming ? "Von" : "An"}: {other?.display_name ?? "LPR-Mitglied"}
                        </strong>
                        <time className="text-xs text-muted-foreground">
                          {new Date(m.created_at).toLocaleString("de-DE")}
                        </time>
                      </div>
                      {m.subject && <h2 className="mt-2 font-semibold">{m.subject}</h2>}
                      <p className="mt-2 whitespace-pre-wrap text-sm">{m.body}</p>
                      <span className="mt-2 block text-xs text-muted-foreground">
                        {incoming ? (m.read_at ? "Gelesen" : "Ungelesen") : "Gesendet"}
                      </span>
                    </article>
                  );
                })}
              </div>
            </div>
            <form
              className="h-fit space-y-3 rounded-xl bg-note-paper p-4"
              onSubmit={(e) => {
                e.preventDefault();
                sendInbox.mutate();
              }}
            >
              <h2 className="font-hand text-3xl text-ink">Neue Nachricht</h2>
              <label className="block text-sm font-medium text-ink">Empfänger-Adresse</label>
              <Input
                value={recipient}
                onChange={(e) => setRecipient(e.target.value)}
                placeholder="name@lpr-friedensschule.app"
                required
                list="lpr-recipients"
              />
              <datalist id="lpr-recipients">
                {people.data
                  ?.filter((p) => p.id !== user.id && p.username)
                  .map((p) => (
                    <option key={p.id} value={`${p.username}@lpr-friedensschule.app`}>
                      {p.display_name}
                    </option>
                  ))}
              </datalist>
              <label className="block text-sm font-medium text-ink">Betreff</label>
              <Input
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Betreff (optional)"
              />
              <label className="block text-sm font-medium text-ink">Nachricht</label>
              <Textarea
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Schreibe deine Nachricht …"
                rows={5}
                required
              />
              <Button
                type="submit"
                className="w-full"
                disabled={sendInbox.isPending || !body.trim() || !recipient.trim()}
              >
                <Send className="mr-2 size-4" />
                Nachricht senden
              </Button>
            </form>
          </div>
        ) : (
          <div className="mt-6">
            <h1 className="font-hand text-4xl text-ink">Mitarbeitenden-Chat</h1>
            <p className="text-sm text-muted-foreground">
              Gemeinsamer interner Chat für Admins und Redaktion.
            </p>
            <div className="mt-4 max-h-[55vh] space-y-3 overflow-y-auto rounded-xl border bg-card p-4">
              {staff.data?.map((m) => (
                <article
                  key={m.id}
                  className={cn(
                    "max-w-[85%] rounded-xl p-3",
                    m.sender_id === user.id
                      ? "ml-auto bg-primary text-primary-foreground"
                      : "bg-muted",
                  )}
                >
                  <p className="mb-1 text-xs font-semibold opacity-75">
                    {people.data?.find((p) => p.id === m.sender_id)?.display_name ??
                      "Mitarbeitende"}
                  </p>
                  <p className="whitespace-pre-wrap text-sm">{m.body}</p>
                  <time className="mt-1 block text-right text-[11px] opacity-70">
                    {new Date(m.created_at).toLocaleString("de-DE")}
                  </time>
                </article>
              ))}
              {!staff.data?.length && (
                <p className="text-center text-sm text-muted-foreground">
                  Noch keine Chat-Nachrichten.
                </p>
              )}
            </div>
            <form
              className="mt-3 flex gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                sendStaff.mutate();
              }}
            >
              <Input
                value={chatBody}
                onChange={(e) => setChatBody(e.target.value)}
                placeholder="Nachricht an alle Mitarbeitenden …"
              />
              <Button type="submit" disabled={sendStaff.isPending || !chatBody.trim()}>
                <Send className="size-4" />
              </Button>
            </form>
          </div>
        )}
      </section>
    </main>
  );
}
