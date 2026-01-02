# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.1.0] - 2026-01-02

### Added

- Initial release of RemoteMic
- Mobile app (iOS and Android) with Expo
  - Audio capture with microphone selection
  - Device discovery via mDNS
  - WebSocket server for audio streaming
  - Background audio streaming support
  - Persistent notifications for active streaming
  - Auto-reconnection on connection loss
- Desktop app (macOS, Windows, Linux) with Electron
  - Client mode: receive audio from mobile devices
  - Server mode: share desktop microphone
  - Device discovery and pairing
  - Audio level visualization
  - Virtual audio driver integration
- Core library
  - Protocol serialization (binary format for audio)
  - Audio codec (PCM with 16-bit conversion)
  - Jitter buffer for packet reordering
  - AES-256-GCM encryption
  - 6-digit pairing code system
- Virtual audio drivers
  - macOS: CoreAudio HAL plugin
  - Windows: Virtual audio device driver
  - Linux: PulseAudio/PipeWire virtual source
- Full test coverage
  - Unit tests for all packages
  - Integration tests (E2E)
  - Performance tests

### Security

- End-to-end encryption with AES-256-GCM
- Secure pairing with 6-digit codes
- No data sent to external servers

### Performance

- Sub-50ms latency
- Stable streaming for 1+ hours
- Minimal memory footprint
