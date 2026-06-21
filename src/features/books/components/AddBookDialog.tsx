import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Dialog } from '../../../shared/components/Dialog';
import { Button } from '../../../shared/components/Button';
import { FormField } from '../../../shared/components/FormField';
import { useAddBookMutation } from '../api/bookQueries';
import { addBookSchema, AddBookFormValues } from '../validation/bookSchemas';
import { ApiError } from '../../../shared/api/problemDetails';
import styles from './AddBookDialog.module.css';

interface Props {
  open: boolean;
  onClose: () => void;
}

export function AddBookDialog({ open, onClose }: Props) {
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<AddBookFormValues>({
    resolver: zodResolver(addBookSchema),
  });

  const mutation = useAddBookMutation();

  useEffect(() => {
    if (!open) reset();
  }, [open, reset]);

  const onSubmit = async (values: AddBookFormValues) => {
    try {
      await mutation.mutateAsync(values);
      onClose();
      reset();
    } catch (err) {
      if (err instanceof ApiError && err.problem?.errors) {
        const fieldMap: Record<string, keyof AddBookFormValues> = {
          title: 'title',
          author: 'owner',
          isbn: 'isbn',
          publishedDate: 'publishedDate',
        };
        for (const [apiField, formField] of Object.entries(fieldMap)) {
          const messages = err.problem.errors[apiField];
          if (messages?.length) {
            setError(formField, { message: messages[0] });
          }
        }
      }
    }
  };

  return (
    <Dialog open={open} onClose={onClose} title="Add Book" titleId="add-book-title">
      <form onSubmit={handleSubmit(onSubmit)} className={styles.form} noValidate>
        <div className={styles.fields}>
          <FormField
            label="Title"
            id="add-title"
            error={errors.title?.message}
            required
            {...register('title')}
          />
          <FormField
            label="Owner"
            id="add-owner"
            error={errors.owner?.message}
            required
            {...register('owner')}
          />
          <FormField
            label="ISBN"
            id="add-isbn"
            error={errors.isbn?.message}
            required
            {...register('isbn')}
          />
          <FormField
            label="Published Date"
            id="add-published-date"
            type="date"
            error={errors.publishedDate?.message}
            required
            {...register('publishedDate')}
          />
        </div>

        {mutation.isError && !(mutation.error instanceof ApiError && mutation.error.problem?.errors) && (
          <p role="alert" className={styles.globalError}>
            {mutation.error instanceof ApiError
              ? mutation.error.message
              : 'An unexpected error occurred. Please try again.'}
          </p>
        )}

        <div className={styles.actions}>
          <Button type="button" variant="secondary" onClick={onClose} disabled={mutation.isPending}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" pending={mutation.isPending}>
            Add Book
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
