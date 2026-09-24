import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { catalogSchema } from "./catalog";

export const getPublishedCatalog = createServerFn({ method: "GET" }).handler(async () => {
  const { readPublishedCatalog } = await import("./catalog-store.server");
  return readPublishedCatalog();
});

export const publishCatalog = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((value: unknown) => catalogSchema.parse(value))
  .handler(async ({ data, context }) => {
    const { data: isAdmin, error } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (error || isAdmin !== true)
      throw new Error("Only an authenticated administrator can publish the catalog.");
    const { writePublishedCatalog } = await import("./catalog-store.server");
    return writePublishedCatalog(data);
  });
