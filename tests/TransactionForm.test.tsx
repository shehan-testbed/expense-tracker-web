import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { Category } from '../src/api/types';
import { TransactionForm } from '../src/components/TransactionForm';

const categories: Category[] = [
  { id: 'c1', name: 'Groceries', type: 'expense' },
  { id: 'c2', name: 'Salary', type: 'income' },
];

const renderForm = (onSubmit = vi.fn().mockResolvedValue(undefined)) => {
  render(
    <TransactionForm
      categories={categories}
      defaultDate="2026-02-14"
      onSubmit={onSubmit}
      onCancel={vi.fn()}
    />,
  );
  return onSubmit;
};

describe('TransactionForm', () => {
  it('offers only categories of the selected type and submits the values', async () => {
    const user = userEvent.setup();
    const onSubmit = renderForm();
    expect(screen.queryByRole('option', { name: 'Salary' })).not.toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText('Type'), 'income');
    expect(screen.queryByRole('option', { name: 'Groceries' })).not.toBeInTheDocument();
    await user.type(screen.getByLabelText('Amount'), '12.50');
    await user.selectOptions(screen.getByLabelText('Category'), 'Salary');
    await user.click(screen.getByRole('button', { name: 'Save' }));

    expect(onSubmit).toHaveBeenCalledWith({
      type: 'income',
      amount: 12.5,
      categoryId: 'c2',
      date: '2026-02-14',
      description: '',
    });
  });

  it('shows the error when saving fails', async () => {
    const user = userEvent.setup();
    renderForm(vi.fn().mockRejectedValue(new Error('Server down')));
    await user.type(screen.getByLabelText('Amount'), '1');
    await user.selectOptions(screen.getByLabelText('Category'), 'Groceries');
    await user.click(screen.getByRole('button', { name: 'Save' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Server down');
    expect(screen.getByRole('button', { name: 'Save' })).toBeEnabled();
  });
});
