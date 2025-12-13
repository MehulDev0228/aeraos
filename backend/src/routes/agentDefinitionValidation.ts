import { z } from 'zod';

// We want "valid JSON" (objects/arrays/primitives), but for our contract we
// enforce structure for some fields.
const jsonValue: z.ZodType<unknown> = z.union([
  z.string(),
  z.number(),
  z.boolean(),
  z.null(),
  z.array(z.unknown()),
  z.record(z.unknown())
]);

export const agentDefinitionCreateSchema = z.object({
  version: z.string().min(1),
  goal: z.string().min(1),

  // Declarative only.
  triggers: jsonValue,

  // Must be capability labels (strings), not implementations.
  tools: z.array(z.string().min(1)),

  // Must be explicit restrictions (strings).
  constraints: z.array(z.string().min(1)).default([]),

  // Must be JSON object-like (schema). We accept any JSON value but require object.
  output_schema: z.record(z.unknown())
});

export const agentDefinitionUpdateSchema = agentDefinitionCreateSchema.partial().refine(
  (v) => Object.keys(v).length > 0,
  { message: 'At least one field must be provided' }
);

export type AgentDefinitionCreateInput = z.infer<typeof agentDefinitionCreateSchema>;
export type AgentDefinitionUpdateInput = z.infer<typeof agentDefinitionUpdateSchema>;
