import { z } from 'zod';

export const RiskTierSchema = z.enum(['read_only', 'reversible_write', 'irreversible']);
export const AgentTypeSchema = z.enum(['research', 'form_fill', 'summarizer']);

export const PlanStepSchema = z.object({
  sequence: z.number().int().positive(),
  agentType: AgentTypeSchema,
  actionDescription: z.string().min(1),
  riskTier: RiskTierSchema,
  requiredScope: z.object({
    site: z.string(),
    permissionType: z.enum([
      'read_page',
      'fill_form',
      'click_reversible',
      'submit_form',
      'make_payment',
      'delete_data',
      'send_message'
    ])
  }),
  inputData: z.record(z.any()).optional()
});

export const GeneratedPlanSchema = z.object({
  goalText: z.string().min(1),
  mode: z.enum(['assist', 'execute']),
  estimatedSteps: z.number().int().positive(),
  steps: z.array(PlanStepSchema).min(1)
});

export type GeneratedPlan = z.infer<typeof GeneratedPlanSchema>;
export type PlanStepInput = z.infer<typeof PlanStepSchema>;
