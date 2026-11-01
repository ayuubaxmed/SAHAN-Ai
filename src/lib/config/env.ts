import { z } from "zod";

const schema = z.object({
  GEMINI_API_KEY: z.string().min(1, "GEMINI_API_KEY waa ka maqan yahay"),
  GEMINI_MODEL: z.string().default("gemini-flash-latest"),
});

export function getEnv() {
  return schema.parse(process.env);
}
