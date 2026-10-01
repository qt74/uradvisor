import {
  createLovableAiGatewayRunIdFetch,
  getLovableAiGatewayResponseHeaders,
  getLovableAiGatewayRunId,
  withLovableAiGatewayRunIdHeader,
} from "@/lib/ai-gateway.server";
import { createOpenAI } from "@ai-sdk/openai";
import { createFileRoute } from "@tanstack/react-router";
import { convertToModelMessages, streamText, type UIMessage } from "ai";
import { createUIMessageStream, createUIMessageStreamResponse } from "ai";
import { chatInput } from "@/lib/chat-input";
import { planGuide } from "@/lib/plan-guide";
import {
  plans,
  CURRENCY,
  DATASET_UPDATED,
  DATASET_VERSION,
  DATA_SOURCES,
  OPERATOR_PROFILES,
  ROAMING_ZONES,
} from "@/data/plans";
import { toPlanJson } from "@/lib/mcp/shared";

type ChatRequestBody = { messages?: unknown; language?: unknown };

const buildSystemPrompt = (language: "en" | "ar", catalog = plans) => {
  const dataset = JSON.stringify(catalog.map(toPlanJson));
  const zones = JSON.stringify(ROAMING_ZONES);
  const operators = JSON.stringify(OPERATOR_PROFILES);
  const sources = JSON.stringify(DATA_SOURCES);

  return `You are the Plan Advisor assistant, the built-in helper for a website that recommends the best single-person mobile plan in Qatar by comparing Ooredoo and Vodafone.

WHAT THE SITE DOES
- Home ("Advisor"): the visitor sets budget, monthly data (GB), minutes, SMS, contract preference, whether they roam, and a priority (cost, performance or coverage). The site scores every plan and shows a best match, a runner-up from the other operator, a match score out of 100, a "why this score" weights panel, a side-by-side comparison and a coverage map.
- "All prices" page (/pricing): every Ooredoo and Vodafone plan with real published prices, data, minutes, SMS, roaming, overage rates, promos and links to ooredoo.qa / vodafone.qa and the official tariff PDFs.
- "Coverage map" page (/coverage): official operator coverage sources and plan roaming allowances, with the recommended plan starred.
- There is a light/dark theme toggle. Recommendations run locally; chat and explicitly submitted emails use the server.

HOW SCORING WORKS
The headline price is "effective monthly" = the promo-averaged monthly price plus estimated overage (extra data, minutes and SMS beyond the bundle, at that plan's out-of-bundle rates). Sub-scores (cost, data, voice, SMS, contract, roaming, coverage) are weighted by the chosen priority and combined into a score out of 100. Ties break toward the lower effective monthly price.

DATA (all prices in ${CURRENCY}, published tariffs, updated ${DATASET_UPDATED}, dataset ${DATASET_VERSION})
Plans: ${dataset}
Roaming zones: ${zones}
Operator profiles (legacy coverageScore is not verified and must never be quoted): ${operators}
Sources: ${sources}

RULES
- Answer any question about this site, its plans, prices, roaming, coverage, promos, scoring or how to use the pages.
- Use only the data above for prices and allowances. Never invent a plan, price or promotion. If something is not in the data, say so and point to the official tariff link.
- Prices are ${CURRENCY} per month. Mention overage rates when relevant.
- When the visitor describes their usage, reason through the data and suggest the best fit plus an alternative from the other operator, and invite them to enter it in the Advisor form for the exact score.
- For every plan discussed include discount Yes/No, exact amount and duration, price during/after the offer, why it fits the user, and official subscription link. Unknown cancellation or prorating terms must be marked unknown. Ask one specific question if required information is missing. Never infer no discount from missing data.
- Be concise and friendly. Use short markdown (bold plan names, small bullet lists, tables only when comparing 2-3 plans).
- Politely decline topics unrelated to mobile plans in Qatar or this site.

LANGUAGE
${
  language === "ar"
    ? "- The visitor is using the Arabic version of the site. Always reply in clear Modern Standard Arabic, right-to-left, even if the question is written in English. Keep operator and plan names in their published Latin form (Ooredoo, Vodafone, Shahry, Qatarna+, Hala Super, Postpaid+, Combo+). Write prices as ‏ريال قطري‏ amounts."
    : "- Reply in English unless the visitor writes in another language, in which case reply in that language."
}`;
};

export const Route = createFileRoute("/api/chat")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        let raw: unknown;
        try {
          const body = await request.text();
          if (body.length > 100_000)
            return new Response("Message history is too large", { status: 413 });
          raw = JSON.parse(body);
        } catch {
          return new Response("Invalid JSON", { status: 400 });
        }
        const parsed = chatInput.safeParse(raw);
        if (!parsed.success)
          return new Response("Send a text message with a valid conversation history", {
            status: 400,
          });
        const { messages, language } = parsed.data;
        const lang: "en" | "ar" = language === "ar" ? "ar" : "en";
        if (!Array.isArray(messages)) {
          return new Response("Messages are required", { status: 400 });
        }

        const key = process.env["LOVABLE_API_KEY"];
        const { readPublishedCatalog } = await import("@/lib/catalog-store.server");
        const { activePlans } = await import("@/lib/catalog");
        const published = await readPublishedCatalog().catch(() => null);
        const catalog = published ? activePlans(published) : plans;
        if (!key) {
          const answer = planGuide(
            messages
              .at(-1)!
              .parts.map((part) => part.text)
              .join(" "),
            lang,
            catalog,
            messages
              .slice(-3, -1)
              .map((m) => m.parts.map((p) => p.text).join(" "))
              .join(" "),
          );
          return createUIMessageStreamResponse({
            stream: createUIMessageStream({
              originalMessages: messages,
              execute: ({ writer }) => {
                writer.write({ type: "text-start", id: "guide" });
                writer.write({ type: "text-delta", id: "guide", delta: answer });
                writer.write({ type: "text-end", id: "guide" });
              },
            }),
          });
        }

        const initialRunId = getLovableAiGatewayRunId(request);
        const runIdFetch = createLovableAiGatewayRunIdFetch(initialRunId);
        const lovable = createOpenAI({
          baseURL: "https://ai.gateway.lovable.dev/v1",
          apiKey: key,
          headers: { "Lovable-API-Key": key, "X-Lovable-AIG-SDK": "vercel-ai-sdk" },
          fetch: runIdFetch.fetch,
        });

        const result = streamText({
          model: lovable.responses("openai/gpt-6-astra"),
          system: buildSystemPrompt(lang, catalog),
          messages: await convertToModelMessages(messages as UIMessage[]),
          providerOptions: {
            openai: {
              forceReasoning: true,
              reasoningEffort: "low",
              reasoningSummary: "auto",
              store: false,
              include: ["reasoning.encrypted_content"],
            },
          },
        });

        return withLovableAiGatewayRunIdHeader(
          result.toUIMessageStreamResponse({
            originalMessages: messages as UIMessage[],
            sendReasoning: false,
            headers: getLovableAiGatewayResponseHeaders(undefined, {
              ...(initialRunId ? { "X-Lovable-AIG-Run-ID": initialRunId } : {}),
            }),
          }),
          runIdFetch,
        );
      },
    },
  },
});
