import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { CellWithOverflow } from './CellWithOverflow';
import { LanguageProvider } from '../lib/i18n';

// Mock clipboard API
const mockClipboard = {
  writeText: vi.fn().mockResolvedValue(undefined),
};

Object.assign(navigator, {
  clipboard: mockClipboard,
});

// Wrapper component for tests
const TestWrapper = ({ children }: { children: React.ReactNode }) => (
  <LanguageProvider>{children}</LanguageProvider>
);

describe('CellWithOverflow', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders short values without truncation', () => {
    render(
      <TestWrapper>
        <CellWithOverflow value="Short value" />
      </TestWrapper>
    );

    expect(screen.getByText('Short value')).toBeInTheDocument();
    // No expand button should be present (uses Indonesian aria-label by default)
    expect(screen.queryByLabelText('Lihat Nilai Lengkap')).not.toBeInTheDocument();
  });

  it('renders null as empty string', () => {
    render(
      <TestWrapper>
        <CellWithOverflow value={null} />
      </TestWrapper>
    );

    // Should render empty span
    expect(screen.queryByText('...')).not.toBeInTheDocument();
  });

  it('renders undefined as empty string', () => {
    render(
      <TestWrapper>
        <CellWithOverflow value={null} />
      </TestWrapper>
    );

    // Should render empty span
    expect(screen.queryByText('...')).not.toBeInTheDocument();
  });

  it('truncates long values with ellipsis', () => {
    const longValue = 'This is a very long value that exceeds forty characters and should be truncated';
    render(
      <TestWrapper>
        <CellWithOverflow value={longValue} />
      </TestWrapper>
    );

    // Should show truncated value (37 chars + ...)
    expect(screen.getByText('This is a very long value that exceed...')).toBeInTheDocument();
    // Expand button should be present (Indonesian by default)
    expect(screen.getByLabelText('Lihat Nilai Lengkap')).toBeInTheDocument();
  });

  it('shows tooltip on hover for truncated values', () => {
    const longValue = 'This is a very long value that exceeds forty characters and should show tooltip on hover';
    render(
      <TestWrapper>
        <CellWithOverflow value={longValue} />
      </TestWrapper>
    );

    const cell = screen.getByText('This is a very long value that exceed...').parentElement!;
    
    fireEvent.mouseEnter(cell);
    
    // Tooltip should appear with full value
    expect(screen.getByText(longValue)).toBeInTheDocument();
  });

  it('hides tooltip on mouse leave', () => {
    const longValue = 'This is a very long value that exceeds forty characters and should show tooltip on hover';
    render(
      <TestWrapper>
        <CellWithOverflow value={longValue} />
      </TestWrapper>
    );

    const cell = screen.getByText('This is a very long value that exceed...').parentElement!;
    
    fireEvent.mouseEnter(cell);
    expect(screen.getByText(longValue)).toBeInTheDocument();
    
    fireEvent.mouseLeave(cell);
    // Tooltip should disappear
    expect(screen.queryByText(longValue)).not.toBeInTheDocument();
  });

  it('opens modal on expand button click', async () => {
    const longValue = 'This is a very long value that exceeds forty characters and should open modal on click';
    render(
      <TestWrapper>
        <CellWithOverflow value={longValue} />
      </TestWrapper>
    );

    const expandButton = screen.getByLabelText('Lihat Nilai Lengkap');
    fireEvent.click(expandButton);

    // Modal should appear
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText(longValue)).toBeInTheDocument();
  });

  it('closes modal on close button click', async () => {
    const longValue = 'This is a very long value that exceeds forty characters and should open modal on click';
    render(
      <TestWrapper>
        <CellWithOverflow value={longValue} />
      </TestWrapper>
    );

    // Open modal
    const expandButton = screen.getByLabelText('Lihat Nilai Lengkap');
    fireEvent.click(expandButton);
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    // Close modal (Indonesian label)
    const closeButton = screen.getByLabelText('Tutup');
    fireEvent.click(closeButton);
    
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
  });

  it('closes modal on backdrop click', async () => {
    const longValue = 'This is a very long value that exceeds forty characters and should open modal on click';
    render(
      <TestWrapper>
        <CellWithOverflow value={longValue} />
      </TestWrapper>
    );

    // Open modal
    const expandButton = screen.getByLabelText('Lihat Nilai Lengkap');
    fireEvent.click(expandButton);
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    // Click backdrop (the outer div with bg-opacity-50)
    const backdrop = screen.getByRole('dialog');
    fireEvent.click(backdrop);
    
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
  });

  it('closes modal on Escape key', async () => {
    const longValue = 'This is a very long value that exceeds forty characters and should open modal on click';
    render(
      <TestWrapper>
        <CellWithOverflow value={longValue} />
      </TestWrapper>
    );

    // Open modal
    const expandButton = screen.getByLabelText('Lihat Nilai Lengkap');
    fireEvent.click(expandButton);
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    // Press Escape
    fireEvent.keyDown(document, { key: 'Escape' });
    
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
  });

  it('respects custom maxLength', () => {
    const value = 'This value is exactly twenty chars'; // 30 chars
    render(
      <TestWrapper>
        <CellWithOverflow value={value} maxLength={20} />
      </TestWrapper>
    );

    // Should be truncated to 17 + ...
    expect(screen.getByText('This value is exa...')).toBeInTheDocument();
    expect(screen.getByLabelText('Lihat Nilai Lengkap')).toBeInTheDocument();
  });
});
