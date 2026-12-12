import { defineCollection, z } from 'astro:content';
import { CALL_NUMBER_REGEX, parseCallNumber } from '../lib/callNumber';

const callNumberSchema = z
  .string()
  .regex(CALL_NUMBER_REGEX)
  .refine(
    (value) => {
      try {
        parseCallNumber(value);
        return true;
      } catch {
        return false;
      }
    },
    { message: 'Call number must encode a valid calendar date' }
  );

const NO_AI_ART_REGEX = /(watermarked_img|ai-generated|mockup)/i;

export const resumeProfileSchema = z
  .object({
    fullName: z.string().min(2),
    catalogName: z.string().min(2),
    headline: z.string().min(10),
    location: z.string().min(2),
    experienceYears: z.string().min(2),
    callNumber: callNumberSchema,
    updatedDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    summary: z.string().min(20).max(420),
    writingNote: z.string().min(10),
    links: z
      .object({
        email: z.string().email(),
        github: z.string().url(),
        linkedin: z.string().url(),
        resumePdfPath: z.string().min(1),
      })
      .strict(),
    keyImpact: z.array(z.string().min(5)).min(3).max(5),
    experienceHighlights: z
      .array(
        z
          .object({
            company: z.string().min(2),
            role: z.string().min(2),
            period: z.string().min(4),
          })
          .strict()
      )
      .min(3)
      .max(6),
    capabilities: z.array(z.string().min(2)).min(4).max(8),
  })
  .strict();

export const loopCardSchema = z
  .object({
    order: z.number().int().positive(),
    callNumber: callNumberSchema,
    startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    company: z.string().min(2),
    role: z.string().min(2),
    period: z.string().min(4),
    title: z.string().min(4),
    loopMetricBefore: z.string().min(1),
    loopMetricAfter: z.string().min(1),
    loopMetricLabel: z.string().min(2),
    secondaryMetrics: z.array(z.string()).default([]),
    constraint: z.string().min(10),
    intervention: z.string().min(10),
    tighterLoop: z.string().min(10),
    techStack: z.array(z.string().min(1)).min(1),
    diagramImage: z
      .object({
        src: z
          .string()
          .min(1)
          .refine((s) => !NO_AI_ART_REGEX.test(s), {
            message: 'AI-generated mockup assets must not be used in site content',
          }),
        alt: z.string().min(10),
        isPlaceholder: z.boolean(),
        caption: z.string().optional(),
      })
      .strict()
      .optional(),
  })
  .strict();

export const stacksPostSchema = z
  .object({
    order: z.number().int().positive(),
    callNumber: callNumberSchema,
    publishDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    title: z.string().min(5),
    subtitle: z.string().min(5),
    field: z.string().min(3),
    circulationStatus: z.enum(['OPEN', 'DRAFT']).default('OPEN'),
    summary: z.string().min(20),
    tags: z.array(z.string().min(1)).min(1),
    artwork: z
      .object({
        src: z
          .string()
          .min(1)
          .refine((s) => !NO_AI_ART_REGEX.test(s), {
            message: 'AI-generated mockup assets must not be used in site content',
          }),
        alt: z.string().min(10),
        isPlaceholder: z.boolean(),
        artistName: z.string().min(2),
        artistUrl: z.string().url().optional(),
        permissionVerified: z.boolean(),
      })
      .strict()
      .refine(
        (art) => art.isPlaceholder || art.permissionVerified === true,
        {
          message:
            'Non-placeholder guest artwork must have permissionVerified: true',
        }
      ),
  })
  .strict();

const profile = defineCollection({
  type: 'data',
  schema: resumeProfileSchema,
});

const loops = defineCollection({
  type: 'content',
  schema: loopCardSchema,
});

const stacks = defineCollection({
  type: 'content',
  schema: stacksPostSchema,
});

export const collections = { profile, loops, stacks };
