# RemoteMic Windows Virtual Audio Driver

This directory contains the Windows virtual audio driver that creates a virtual microphone input device.

## Overview

The driver is implemented using Windows Audio Device Driver API. It appears in Windows Sound Settings as a microphone input device named "RemoteMic Virtual Mic".

## Architecture

```
┌─────────────────────────────────┐
│     RemoteMic Desktop App       │
│  (Electron - Main Process)      │
└───────────────┬─────────────────┘
                │ Named Pipe / SharedMemory
                ▼
┌─────────────────────────────────┐
│   RemoteMic Audio Driver        │
│   (Windows Audio Driver)        │
└───────────────┬─────────────────┘
                │ WASAPI
                ▼
┌─────────────────────────────────┐
│     Windows Audio System        │
│   (Applications see as mic)     │
└─────────────────────────────────┘
```

## Building

### Prerequisites
- Visual Studio 2022 with C++ workload
- Windows Driver Kit (WDK)
- Windows SDK

### Build Steps
```powershell
# Open Developer Command Prompt
msbuild RemoteMicDriver.sln /p:Configuration=Release /p:Platform=x64
```

## Installation

### Option 1: NSIS Installer
```powershell
# Build installer
makensis installer.nsi

# Run installer (requires admin)
RemoteMicDriverSetup.exe
```

### Option 2: Manual Installation
```powershell
# Requires admin
pnputil /add-driver RemoteMicDriver.inf
```

## IPC Communication

The driver communicates with the Electron app via:
1. **Named Pipe** - `\\.\pipe\RemoteMicAudio`
2. **Shared Memory** - For audio buffer transfer

### Audio Buffer Format
- Sample Rate: 48000 Hz
- Channels: 1 (Mono)
- Bit Depth: 32-bit float
- Buffer Size: 256 samples

## Code Signing

For distribution, the driver must be:
1. Signed with an EV Code Signing certificate
2. Submitted for Microsoft attestation signing
3. Or use a test signing certificate for development

## Testing

To verify the driver is installed:
```powershell
# List audio devices
Get-PnpDevice -Class AudioEndpoint | Where-Object {$_.FriendlyName -like "*RemoteMic*"}
```
