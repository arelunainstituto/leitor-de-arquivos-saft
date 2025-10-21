import { describe, it, expect, vi } from 'vitest';
import '@testing-library/jest-dom/vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import React from 'react';

// Mock Revolut payment hooks
vi.mock('@/lib/revolut/hooks/payments', () => {
  const draftPayment = {
    id: 'pay_test_001',
    request_id: null,
    amount: 50,
    currency: 'EUR',
    source_account_id: 'acc_001',
    target_account_id: 'acc_002',
    counterparty_id: null,
    reference: 'Teste',
    state: 'draft',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };
  const approvedPayment = { ...draftPayment, state: 'approved' };
  return {
    useCreatePaymentDraft: () => ({
      mutateAsync: vi.fn(async () => draftPayment),
      data: undefined,
      isPending: false,
    }),
    useApprovePayment: () => ({
      mutateAsync: vi.fn(async () => approvedPayment),
      isPending: false,
    }),
  };
});

import { PaymentsSection } from './PaymentsSection';

describe('PaymentsSection', () => {
  it('creates a draft and updates state to approved after clicking Aprovar', async () => {
    render(<PaymentsSection />);

    // Fill the form
    const amount = screen.getByLabelText('Montante') as HTMLInputElement;
    fireEvent.change(amount, { target: { value: '50' } });
    const currency = screen.getByLabelText('Moeda') as HTMLInputElement;
    fireEvent.change(currency, { target: { value: 'EUR' } });
    const source = screen.getByLabelText('Conta origem') as HTMLInputElement;
    fireEvent.change(source, { target: { value: 'acc_001' } });
    const target = screen.getByLabelText('Conta destino') as HTMLInputElement;
    fireEvent.change(target, { target: { value: 'acc_002' } });
    const reference = screen.getByLabelText('Referência') as HTMLInputElement;
    fireEvent.change(reference, { target: { value: 'Teste' } });

    // Submit draft
    fireEvent.click(screen.getByRole('button', { name: 'Guardar como Draft' }));

    // Draft appears
    expect(await screen.findByText('Draft criado')).toBeVisible();
    expect(await screen.findByText(/Estado: draft/)).toBeVisible();

    // Approve
    fireEvent.click(screen.getByRole('button', { name: 'Aprovar' }));

    // State updates to approved
    expect(await screen.findByText(/Estado: approved/)).toBeVisible();
  });
});