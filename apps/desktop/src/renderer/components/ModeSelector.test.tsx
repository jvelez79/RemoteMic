import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ModeSelector } from './ModeSelector';
import { useAppStore } from '../store/appStore';

// Mock the store
vi.mock('../store/appStore', () => ({
  useAppStore: vi.fn(),
}));

const mockUseAppStore = useAppStore as unknown as ReturnType<typeof vi.fn>;

describe('ModeSelector', () => {
  const mockSetMode = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render client and server mode buttons', () => {
    mockUseAppStore.mockReturnValue({
      mode: 'client',
      setMode: mockSetMode,
    });

    render(<ModeSelector />);

    expect(screen.getByRole('button', { name: /client/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /server/i })).toBeInTheDocument();
  });

  it('should highlight active mode', () => {
    mockUseAppStore.mockReturnValue({
      mode: 'client',
      setMode: mockSetMode,
    });

    render(<ModeSelector />);

    const clientBtn = screen.getByRole('button', { name: /client/i });
    const serverBtn = screen.getByRole('button', { name: /server/i });

    expect(clientBtn).toHaveClass('active');
    expect(serverBtn).not.toHaveClass('active');
  });

  it('should call setMode when clicking server button', () => {
    mockUseAppStore.mockReturnValue({
      mode: 'client',
      setMode: mockSetMode,
    });

    render(<ModeSelector />);

    fireEvent.click(screen.getByRole('button', { name: /server/i }));

    expect(mockSetMode).toHaveBeenCalledWith('server');
  });

  it('should call setMode when clicking client button', () => {
    mockUseAppStore.mockReturnValue({
      mode: 'server',
      setMode: mockSetMode,
    });

    render(<ModeSelector />);

    fireEvent.click(screen.getByRole('button', { name: /client/i }));

    expect(mockSetMode).toHaveBeenCalledWith('client');
  });
});
