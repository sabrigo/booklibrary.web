import { describe, it, expect } from 'vitest';
import { addBookSchema } from './bookSchemas';

describe('addBookSchema', () => {
  const valid = {
    title: 'Clean Code',
    owner: 'Robert Martin',
    isbn: '978-0132350884',
    publishedDate: '2008-08-01',
  };

  it('accepts valid input', () => {
    expect(addBookSchema.safeParse(valid).success).toBe(true);
  });

  it('rejects empty title', () => {
    const result = addBookSchema.safeParse({ ...valid, title: '' });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].path).toContain('title');
    }
  });

  it('rejects title over 200 chars', () => {
    const result = addBookSchema.safeParse({ ...valid, title: 'a'.repeat(201) });
    expect(result.success).toBe(false);
  });

  it('rejects empty owner', () => {
    const result = addBookSchema.safeParse({ ...valid, owner: '' });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].path).toContain('owner');
    }
  });

  it('rejects owner over 100 chars', () => {
    const result = addBookSchema.safeParse({ ...valid, owner: 'a'.repeat(101) });
    expect(result.success).toBe(false);
  });

  it('rejects empty isbn', () => {
    const result = addBookSchema.safeParse({ ...valid, isbn: '' });
    expect(result.success).toBe(false);
  });

  it('rejects empty publishedDate', () => {
    const result = addBookSchema.safeParse({ ...valid, publishedDate: '' });
    expect(result.success).toBe(false);
  });

  it('trims whitespace from title and owner', () => {
    const result = addBookSchema.safeParse({ ...valid, title: '  Clean Code  ', owner: '  Bob  ' });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.title).toBe('Clean Code');
      expect(result.data.owner).toBe('Bob');
    }
  });
});
