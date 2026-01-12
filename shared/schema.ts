import { z } from "zod";

export const consistencyResultSchema = z.object({
  prediction: z.number(), // 0 or 1
  rationale: z.string(),
  storyId: z.string().optional()
});

export type ConsistencyResult = z.infer<typeof consistencyResultSchema>;
