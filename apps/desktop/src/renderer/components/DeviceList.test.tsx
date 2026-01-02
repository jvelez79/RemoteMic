import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { DeviceList } from './DeviceList';
import { useAppStore } from '../store/appStore';

// Mock the store
vi.mock('../store/appStore', () => ({
  useAppStore: vi.fn(),
}));

const mockUseAppStore = useAppStore as unknown as ReturnType<typeof vi.fn>;

describe('DeviceList', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render empty state when no devices', () => {
    mockUseAppStore.mockReturnValue({
      devices: [],
      connectionState: 'disconnected',
    });

    render(<DeviceList />);

    expect(screen.getByText(/looking for devices/i)).toBeInTheDocument();
  });

  it('should render list of devices', () => {
    const mockDevices = [
      { id: '1', name: 'iPhone 15', host: '192.168.1.100', port: 9999, platform: 'ios' },
      { id: '2', name: 'Pixel 8', host: '192.168.1.101', port: 9999, platform: 'android' },
    ];

    mockUseAppStore.mockReturnValue({
      devices: mockDevices,
      connectionState: 'disconnected',
    });

    render(<DeviceList />);

    expect(screen.getByText('iPhone 15')).toBeInTheDocument();
    expect(screen.getByText('Pixel 8')).toBeInTheDocument();
    expect(screen.getByText('ios')).toBeInTheDocument();
    expect(screen.getByText('android')).toBeInTheDocument();
  });

  it('should show connect button for each device', () => {
    const mockDevices = [
      { id: '1', name: 'Test Device', host: '192.168.1.100', port: 9999, platform: 'ios' },
    ];

    mockUseAppStore.mockReturnValue({
      devices: mockDevices,
      connectionState: 'disconnected',
    });

    render(<DeviceList />);

    expect(screen.getByRole('button', { name: /connect/i })).toBeInTheDocument();
  });

  it('should disable connect buttons when already connecting', () => {
    const mockDevices = [
      { id: '1', name: 'Test Device', host: '192.168.1.100', port: 9999, platform: 'ios' },
    ];

    mockUseAppStore.mockReturnValue({
      devices: mockDevices,
      connectionState: 'connecting',
    });

    render(<DeviceList />);

    expect(screen.getByRole('button', { name: /connect/i })).toBeDisabled();
  });
});
