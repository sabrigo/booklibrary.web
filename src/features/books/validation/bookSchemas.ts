import { z } from 'zod';

export const addBookSchema = z.object({
  title: z.string().trim().min(1, 'Title is required').max(200, 'Title must be 200 characters or fewer'),
  owner: z.string().trim().min(1, 'Owner is required').max(100, 'Owner must be 100 characters or fewer'),
  isbn: z.string().trim().min(1, 'ISBN is required'),
  publishedDate: z.string().min(1, 'Published date is required'),
});

export type AddBookFormValues = z.infer<typeof addBookSchema>;
