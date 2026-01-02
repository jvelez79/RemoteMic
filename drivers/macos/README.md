# RemoteMic macOS Virtual Audio Driver

This directory contains the macOS virtual audio driver that creates a virtual microphone input device.

## Overview

The driver is implemented as a CoreAudio HAL (Hardware Abstraction Layer) plugin. It appears in System Preferences > Sound as a microphone input device named "RemoteMic Virtual Mic".

## Architecture

```
┌─────────────────────────────────┐
│     RemoteMic Desktop App       │
│  (Electron - Main Process)      │
└───────────────┬─────────────────┘
                │ SharedMemory / IPC
                ▼
┌─────────────────────────────────┐
│   RemoteMic Audio Driver        │
│   (CoreAudio HAL Plugin)        │
└───────────────┬─────────────────┘
                │ CoreAudio API
                ▼
┌─────────────────────────────────┐
│     macOS Audio System          │
│   (Applications see as mic)     │
└─────────────────────────────────┘
```

## Files

- `RemoteMicDriver/` - Xcode project for the HAL plugin
- `install.sh` - Installation script
- `uninstall.sh` - Uninstallation script

## Building

```bash
# Build the driver
xcodebuild -project RemoteMicDriver.xcodeproj -scheme RemoteMicDriver

# Install (requires root)
sudo ./install.sh

# Restart CoreAudio
sudo launchctl kickstart -kp system/com.apple.audio.coreaudiod
```

## IPC Communication

The driver communicates with the Electron app via:
1. **Shared Memory** - For audio buffer transfer (low latency)
2. **Named Pipe** - For control messages

### Audio Buffer Format
- Sample Rate: 48000 Hz
- Channels: 1 (Mono)
- Bit Depth: 32-bit float
- Buffer Size: 256 samples

## Code Signing

For distribution, the driver must be:
1. Signed with a Developer ID certificate
2. Notarized by Apple
3. Installed in `/Library/Audio/Plug-Ins/HAL/`

## Testing

To verify the driver is installed:
```bash
# List all audio devices
system_profiler SPAudioDataType

# Check if RemoteMic appears
system_profiler SPAudioDataType | grep RemoteMic
```
