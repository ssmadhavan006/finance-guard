import { z } from 'zod';

export const createRecordSchema = z.object({
  amount:   z.number().positive('Amount must be positive'),
  type:     z.enum(['INCOME', 'EXPENSE']),
  category: z.string().min(1, 'Category is required'),
  date:     z.string().datetime('Invalid date format — use ISO 8601'),
  notes:    z.string().optional(),
});

export const updateRecordSchema = createRecordSchema.partial();
