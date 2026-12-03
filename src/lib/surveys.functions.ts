import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { encodeSurvey, saveSurveySchema } from "./surveys";

export const saveSurvey = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => saveSurveySchema.parse(input))
  .handler(async ({ data, context }) => {
    const values = {
      title: data.survey.title,
      body: encodeSurvey(data.survey),
      category: "info",
      color: "blue",
    };
    const result = data.id
      ? await context.supabase.from("posts").update(values).eq("id", data.id).select("id").single()
      : await context.supabase
          .from("posts")
          .insert({ ...values, created_by: context.userId })
          .select("id")
          .single();
    if (result.error)
      throw new Error(
        "Die Umfrage konnte nicht gespeichert werden. Prüfe deine Bearbeitungsrechte.",
      );
    return { id: result.data.id };
  });

export const deleteSurvey = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ id: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    const { data: deleted, error } = await context.supabase
      .from("posts")
      .delete()
      .eq("id", data.id)
      .select("id")
      .single();
    if (error || !deleted)
      throw new Error("Die Umfrage konnte nicht entfernt werden. Prüfe deine Bearbeitungsrechte.");
    return { id: deleted.id };
  });
