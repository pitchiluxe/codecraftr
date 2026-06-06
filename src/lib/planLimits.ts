import type { Framework } from '@/types';

export type PlanTier = 'free' | 'pro' | 'team';

export const PLAN_LIMITS = {
  free: {
    filesPerMonth:  5,
    fileHistory:    5,
    frameworks:     ['react'] as Framework[],
    githubPush:     false,
    diffViewer:     false,
  },
  pro: {
    filesPerMonth:  Infinity,
    fileHistory:    Infinity,
    frameworks:     ['react', 'vue', 'svelte'] as Framework[],
    githubPush:     true,
    diffViewer:     true,
  },
  team: {
    filesPerMonth:  Infinity,
    fileHistory:    Infinity,
    frameworks:     ['react', 'vue', 'svelte'] as Framework[],
    githubPush:     true,
    diffViewer:     true,
  },
} as const satisfies Record<PlanTier, {
  filesPerMonth: number;
  fileHistory:   number;
  frameworks:    readonly Framework[];
  githubPush:    boolean;
  diffViewer:    boolean;
}>;

export function getLimits(plan: string) {
  return PLAN_LIMITS[(plan as PlanTier) in PLAN_LIMITS ? (plan as PlanTier) : 'free'];
}

/** Count design files uploaded by userId in the current calendar month */
export async function countFilesThisMonth(db: import('@prisma/client').PrismaClient, userId: string) {
  const start = new Date();
  start.setDate(1);
  start.setHours(0, 0, 0, 0);
  return db.designFile.count({
    where: { userId, uploadedAt: { gte: start } },
  });
}
