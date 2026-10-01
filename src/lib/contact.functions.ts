import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
const base = z.object({
  requestId: z.string().uuid(),
  website: z.string().max(200).default(""),
  lang: z.enum(["en", "ar"]).default("en"),
});
const contactSchema = base.extend({
  name: z.string().trim().min(1).max(100),
  email: z.string().trim().email().max(255),
  message: z.string().trim().min(5).max(2000),
  planId: z.string().max(100).optional(),
  planName: z.string().max(120).optional(),
});
export type ContactInput = z.infer<typeof contactSchema>;
export const submitContactMessage = createServerFn({ method: "POST" })
  .validator((data: unknown) => contactSchema.parse(data))
  .handler(async ({ data }) => {
    const { sendOwnerMessage } = await import("./owner-message.server");
    return sendOwnerMessage({
      ...data,
      subject: data.lang === "ar" ? "سؤال جديد إلى مرشد الباقات" : "URAdvisor question",
      text: `${data.name} (${data.email})\n${data.planName ?? ""}\n\n${data.message}`,
      replyTo: data.email,
    });
  });
export const shareRecommendation = createServerFn({ method: "POST" })
  .validator((data: unknown) =>
    base.extend({ rowsText: z.string().trim().min(10).max(8000) }).parse(data),
  )
  .handler(async ({ data }) => {
    const { sendOwnerMessage } = await import("./owner-message.server");
    return sendOwnerMessage({
      ...data,
      subject: data.lang === "ar" ? "مقارنة باقات من مرشد الباقات" : "URAdvisor shared comparison",
      text: data.rowsText,
    });
  });
