import { z } from "zod";

export const chatInput = z
  .object({
    language: z.enum(["en", "ar"]).default("en"),
    messages: z
      .array(
        z.object({
          id: z.string().max(200),
          role: z.enum(["user", "assistant"]),
          parts: z
            .array(z.object({ type: z.literal("text"), text: z.string().max(8000) }))
            .min(1)
            .max(10),
        }),
      )
      .min(1)
      .max(40),
  })
  .refine((body) => body.messages.at(-1)?.role === "user", "A user message is required");
