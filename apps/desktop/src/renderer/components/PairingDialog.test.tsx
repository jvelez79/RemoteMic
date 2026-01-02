import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { PairingDialog } from './PairingDialog';
import { useAppStore } from '../store/appStore';

// Mock the store
vi.mock('../store/appStore', () => ({
  useAppStore: vi.fn(),
}));

const mockUseAppStore = useAppStore as unknown as ReturnType<typeof vi.fn>;

describe('PairingDialog', () => {
  const mockSetShowPairingDialog = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should display pairing code', () => {
    mockUseAppStore.mockReturnValue({
      pairingCode: '123456',
      setShowPairingDialog: mockSetShowPairingDialog,
    });

    render(<PairingDialog />);

    expect(screen.getByText('123456')).toBeInTheDocument();
  });

  it('should show instructions', () => {
    mockUseAppStore.mockReturnValue({
      pairingCode: '123456',
      setShowPairingDialog: mockSetShowPairingDialog,
    });

    render(<PairingDialog />);

    expect(screen.getByText(/enter this code/i)).toBeInTheDocument();
  });

  it('should close dialog when close button is clicked', () => {
    mockUseAppStore.mockReturnValue({
      pairingCode: '123456',
      setShowPairingDialog: mockSetShowPairingDialog,
    });

    render(<PairingDialog />);

    fireEvent.click(screen.getByRole('button', { name: /close/i }));

    expect(mockSetShowPairingDialog).toHaveBeenCalledWith(false);
  });

  it('should show loading state when no code', () => {
    mockUseAppStore.mockReturnValue({
      pairingCode: null,
      setShowPairingDialog: mockSetShowPairingDialog,
    });

    render(<PairingDialog />);

    expect(screen.getByText(/generating/i)).toBeInTheDocument();
  });
});
