import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ConnectionPanel } from './ConnectionPanel';
import { useAppStore } from '../store/appStore';

// Mock the store
vi.mock('../store/appStore', () => ({
  useAppStore: vi.fn(),
}));

const mockUseAppStore = useAppStore as unknown as ReturnType<typeof vi.fn>;

describe('ConnectionPanel', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should show disconnected state', () => {
    mockUseAppStore.mockReturnValue({
      connectionState: 'disconnected',
      connectedDevice: null,
      audioLevel: 0,
      mode: 'client',
    });

    render(<ConnectionPanel />);

    expect(screen.getByText(/disconnected/i)).toBeInTheDocument();
  });

  it('should show connecting state', () => {
    mockUseAppStore.mockReturnValue({
      connectionState: 'connecting',
      connectedDevice: null,
      audioLevel: 0,
      mode: 'client',
    });

    render(<ConnectionPanel />);

    expect(screen.getByText(/connecting/i)).toBeInTheDocument();
  });

  it('should show connected state with device name', () => {
    mockUseAppStore.mockReturnValue({
      connectionState: 'connected',
      connectedDevice: { id: '1', name: 'iPhone 15', platform: 'ios' },
      audioLevel: 0.5,
      mode: 'client',
    });

    render(<ConnectionPanel />);

    expect(screen.getByText(/connected/i)).toBeInTheDocument();
    expect(screen.getByText(/iPhone 15/i)).toBeInTheDocument();
  });

  it('should display audio level meter when connected', () => {
    mockUseAppStore.mockReturnValue({
      connectionState: 'connected',
      connectedDevice: { id: '1', name: 'Test Device', platform: 'ios' },
      audioLevel: 0.75,
      mode: 'client',
    });

    render(<ConnectionPanel />);

    const levelBar = document.querySelector('.audio-level-fill');
    expect(levelBar).toBeInTheDocument();
    expect(levelBar).toHaveStyle({ width: '75%' });
  });
});
