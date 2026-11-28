import { z } from "zod";
import { MAX_ANALYSIS_MOMENTS } from "./passages";

const sourceRange = z.object({
  start: z.number().min(0).max(7200),
  end: z.number().min(0).max(7200),
}).strict().refine(range => range.end > range.start);

export const analysisInput = z.object({
  transcript: z.string().trim().min(100).max(26000),
  lang: z.enum(["fr", "en"]),
  consent: z.literal(true),
  timedPassages: z.array(z.object({
    text: z.string().trim().min(1).max(6000),
    sourceRange,
  }).strict()).min(1).max(360).optional(),
}).strict();

export const analysisResult = z.object({
  synopsis: z.string(),
  themes: z.array(z.string()).max(8),
  editorial_cautions: z.array(z.string()).max(8),
  moments: z.array(z.object({
    title: z.string(),
    excerpt: z.string(),
    rationale: z.string(),
    model_id: z.number().int().min(1).max(12),
    sourceRange: sourceRange.optional(),
  }).strict()).max(MAX_ANALYSIS_MOMENTS),
}).strict();
export type AnalysisResult = z.infer<typeof analysisResult>;
