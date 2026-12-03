import { useState, type FormEvent } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { createUser } from "@/lib/admin.functions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

export function NewUserPanel() {
  const qc = useQueryClient();
  const [username, setUsername] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [password, setPassword] = useState("");
  const [editor, setEditor] = useState(false);
  const create = useMutation({
    mutationFn: () => createUser({ data: { username, displayName, password, editor } }),
    onSuccess: () => {
      toast.success(`Konto ${username.trim().toLowerCase()} angelegt`, {
        description: "Es ist sofort freigegeben.",
      });
      setUsername("");
      setDisplayName("");
      setPassword("");
      setEditor(false);
      qc.invalidateQueries({ queryKey: ["admin-users"] });
    },
    onError: (e: Error) => toast.error("Das hat nicht geklappt", { description: e.message }),
  });

  function submit(e: FormEvent) {
    e.preventDefault();
    create.mutate();
  }

  return (
    <form onSubmit={submit} className="grid max-w-lg gap-4">
      <p className="text-sm text-ink-soft">
        Lege ein Konto direkt an. Es braucht keinen Code und ist sofort freigegeben. Gib der Person
        danach Benutzername und Passwort weiter.
      </p>
      <div className="space-y-1.5">
        <Label htmlFor="nu-username">Benutzername</Label>
        <Input
          id="nu-username"
          autoCapitalize="none"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="z. B. lena.m"
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="nu-name">Angezeigter Name</Label>
        <Input
          id="nu-name"
          value={displayName}
          onChange={(e) => setDisplayName(e.target.value)}
          placeholder="z. B. Lena"
          maxLength={40}
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="nu-pw">Start-Passwort</Label>
        <Input
          id="nu-pw"
          type="text"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="mind. 6 Zeichen"
        />
      </div>
      <label className="flex items-center justify-between gap-3 rounded-lg bg-secondary px-3 py-2 text-sm">
        <span>
          <span className="font-semibold">Redaktion</span>
          <span className="block text-xs text-ink-soft">
            Darf Termine, Rat und Protokolle bearbeiten
          </span>
        </span>
        <Switch checked={editor} onCheckedChange={setEditor} />
      </label>
      <Button type="submit" disabled={create.isPending}>
        {create.isPending ? "Lege an …" : "Konto anlegen"}
      </Button>
    </form>
  );
}
