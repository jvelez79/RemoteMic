# RemoteMic Linux Virtual Audio Driver

This directory contains the Linux virtual audio driver configuration for PulseAudio/PipeWire.

## Overview

On Linux, we use PulseAudio/PipeWire virtual audio modules instead of a kernel driver. This is simpler and doesn't require kernel compilation or root access for the module itself.

## Architecture

```
┌─────────────────────────────────┐
│     RemoteMic Desktop App       │
│  (Electron - Main Process)      │
└───────────────┬─────────────────┘
                │ Unix Socket
                ▼
┌─────────────────────────────────┐
│   PulseAudio/PipeWire Module    │
│   (Virtual Source)              │
└───────────────┬─────────────────┘
                │ PulseAudio API
                ▼
┌─────────────────────────────────┐
│     Linux Audio System          │
│   (Applications see as mic)     │
└─────────────────────────────────┘
```

## PulseAudio Setup

### Create Virtual Microphone

```bash
# Load null sink module (creates a virtual audio device)
pactl load-module module-null-sink sink_name=RemoteMic sink_properties=device.description="RemoteMic_Virtual_Mic"

# Load the virtual source module
pactl load-module module-virtual-source source_name=RemoteMic_Source master=RemoteMic.monitor source_properties=device.description="RemoteMic_Virtual_Mic"
```

### Remove Virtual Microphone

```bash
# Unload modules (run both commands)
pactl unload-module module-virtual-source
pactl unload-module module-null-sink
```

## PipeWire Setup

PipeWire is compatible with PulseAudio commands, but also supports native configuration:

### Create Virtual Microphone

```bash
# Create virtual source using pw-cli
pw-cli create-node adapter factory.name=support.null-audio-sink media.class=Audio/Source node.name=RemoteMic_Source audio.position="MONO" node.description="RemoteMic Virtual Mic"
```

## Automatic Setup Scripts

### install.sh
```bash
#!/bin/bash
# Included in this directory

# Detect audio system
if command -v pipewire &> /dev/null; then
    echo "Using PipeWire..."
    # PipeWire setup
else
    echo "Using PulseAudio..."
    # PulseAudio setup
fi
```

## IPC Communication

The driver communicates with the Electron app via:
1. **Unix Domain Socket** - `/tmp/remotemic.sock`
2. **Shared Memory** - `/dev/shm/remotemic_audio`

### Audio Buffer Format
- Sample Rate: 48000 Hz
- Channels: 1 (Mono)
- Bit Depth: 32-bit float
- Buffer Size: 256 samples

## Testing

To verify the virtual microphone is created:

```bash
# PulseAudio
pactl list sources short | grep RemoteMic

# PipeWire
pw-cli list-objects | grep RemoteMic
```

## Permissions

No special permissions are required for PulseAudio/PipeWire virtual devices. The user just needs to be in the `audio` group:

```bash
sudo usermod -a -G audio $USER
```
