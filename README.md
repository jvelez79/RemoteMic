# RemoteMic

Use your smartphone as a wireless microphone for your computer.

RemoteMic streams audio from your mobile device to your desktop computer, creating a virtual microphone that works with any application - Zoom, Discord, OBS, and more.

## Features

- **Wireless Audio Streaming** - Stream high-quality audio from your phone to your computer
- **Low Latency** - Under 50ms latency for real-time communication
- **Virtual Microphone** - Appears as a native microphone in your system
- **Cross-Platform** - Works on macOS, Windows, and Linux
- **Secure** - End-to-end encrypted audio with pairing codes
- **Zero Configuration** - Automatic device discovery on your local network

## Installation

### Desktop App

Download the latest release for your operating system:

- **macOS**: [RemoteMic.dmg](https://github.com/remotemic/remotemic/releases)
- **Windows**: [RemoteMic-Setup.exe](https://github.com/remotemic/remotemic/releases)
- **Linux**: [RemoteMic.AppImage](https://github.com/remotemic/remotemic/releases)

### Mobile App

- **iOS**: Available on the App Store
- **Android**: Available on Google Play

## Quick Start

1. Install the desktop app and virtual audio driver
2. Install the mobile app on your phone
3. Open both apps on the same WiFi network
4. Select your desktop from the list of discovered devices
5. Enter the pairing code shown on your desktop
6. Start streaming!

## Building from Source

### Prerequisites

- Node.js 20+
- pnpm 9+
- Xcode (macOS) or Visual Studio (Windows) for building drivers

### Clone and Install

```bash
git clone https://github.com/remotemic/remotemic.git
cd remotemic
pnpm install
```

### Development

```bash
# Run all tests
pnpm test

# Start desktop app in development mode
pnpm --filter @remotemic/desktop dev

# Start mobile app
pnpm --filter @remotemic/mobile start
```

### Build

```bash
# Build all packages
pnpm build

# Build desktop app for distribution
pnpm --filter @remotemic/desktop dist

# Build mobile app
pnpm --filter @remotemic/mobile build
```

## Architecture

RemoteMic is a monorepo with the following structure:

```
remotemic/
├── apps/
│   ├── desktop/     # Electron desktop app
│   └── mobile/      # Expo React Native mobile app
├── packages/
│   ├── core/        # Shared audio/networking logic
│   ├── types/       # TypeScript types
│   └── e2e/         # End-to-end integration tests
└── drivers/
    ├── macos/       # macOS virtual audio driver
    ├── windows/     # Windows virtual audio driver
    └── linux/       # Linux PulseAudio/PipeWire setup
```

### Technology Stack

- **Mobile**: React Native with Expo SDK 54
- **Desktop**: Electron with Vite + React
- **Networking**: WebSocket over local network
- **Discovery**: mDNS (Bonjour/Avahi)
- **Audio**: PCM/Opus codecs
- **Security**: AES-256-GCM encryption

## Audio Settings

Default audio configuration:
- Sample Rate: 48000 Hz
- Channels: Mono
- Bit Depth: 16-bit
- Buffer Size: 256 samples (~5ms)

## Troubleshooting

### Desktop app doesn't see mobile device

1. Ensure both devices are on the same WiFi network
2. Check that your firewall allows UDP port 5353 (mDNS)
3. Restart the discovery by clicking "Refresh"

### Virtual microphone not appearing

1. Restart the desktop app
2. On macOS: System Preferences > Security & Privacy > Microphone
3. On Windows: Check Device Manager for the virtual audio device

### High latency or audio dropouts

1. Reduce buffer size in settings
2. Move devices closer to WiFi router
3. Use 5GHz WiFi instead of 2.4GHz

## Contributing

Contributions are welcome! Please read our [Contributing Guide](CONTRIBUTING.md) for details.

## License

MIT License - see [LICENSE](LICENSE) for details.
