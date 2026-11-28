import { z } from 'zod';
import { stripSchema } from './comic';
import { CATEGORIES } from '../config/site';
import { levelKeys } from './categories';
export const postSchema = z.object({
  title:z.string().min(1), issue:z.number().int().positive(), date:z.coerce.date(),
  category:z.enum(CATEGORIES.map(category => category.key)),
  level:z.enum(levelKeys), prerequisites:z.array(z.string()), summary:z.string().min(1), tags:z.array(z.string()),
  strip:stripSchema.optional(),
  series:z.object({name:z.string().min(1),order:z.number().int().positive()}).optional(), draft:z.boolean(),
}).strict();
