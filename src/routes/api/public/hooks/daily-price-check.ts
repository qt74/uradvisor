import { createFileRoute } from "@tanstack/react-router";
import { authenticateCronRequest } from "@/integrations/supabase/cron-auth";

export const Route = createFileRoute("/api/public/hooks/daily-price-check")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const jobSecret = process.env["PRICE_CHECK_SECRET"];
        const provided = /^Bearer ([^\s,]+)$/.exec(request.headers.get("authorization") ?? "")?.[1];

        let allowed = false;
        if (jobSecret && provided) {
          const { createHash, timingSafeEqual } = await import("node:crypto");
          const digest = (v: string) => createHash("sha256").update(v, "utf8").digest();
          allowed = timingSafeEqual(digest(provided), digest(jobSecret));
        }

        if (!allowed) {
          if (!process.env["LOVABLE_CRON_SECRET"]) {
            return new Response("Unauthorized", { status: 401 });
          }
          const denied = await authenticateCronRequest(request);
          if (denied) return denied;
        }

        const { runPriceCheck } = await import("@/lib/price-check.server");
        const result = await runPriceCheck("cron");
        return Response.json(result);
      },
    },
  },
});
