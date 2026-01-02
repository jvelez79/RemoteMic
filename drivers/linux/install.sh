#!/bin/bash

# RemoteMic Linux Virtual Audio Setup
# Works with PulseAudio and PipeWire

set -e

echo "RemoteMic Virtual Audio Setup for Linux"
echo "========================================"

# Function to setup PulseAudio
setup_pulseaudio() {
    echo "Setting up with PulseAudio..."

    # Check if already loaded
    if pactl list sources short 2>/dev/null | grep -q "RemoteMic"; then
        echo "RemoteMic virtual source already exists."
        return 0
    fi

    # Create null sink
    pactl load-module module-null-sink \
        sink_name=RemoteMic \
        sink_properties=device.description="RemoteMic_Virtual_Sink"

    # Create virtual source from the null sink's monitor
    pactl load-module module-virtual-source \
        source_name=RemoteMic_Source \
        master=RemoteMic.monitor \
        source_properties=device.description="RemoteMic_Virtual_Mic"

    echo "PulseAudio virtual microphone created."
}

# Function to setup PipeWire
setup_pipewire() {
    echo "Setting up with PipeWire..."

    # Check if already exists
    if pw-cli list-objects 2>/dev/null | grep -q "RemoteMic"; then
        echo "RemoteMic virtual source already exists."
        return 0
    fi

    # Create virtual audio source using pipewire
    pw-cli create-node adapter \
        factory.name=support.null-audio-sink \
        media.class=Audio/Source \
        node.name=RemoteMic_Source \
        audio.position="MONO" \
        node.description="RemoteMic Virtual Mic"

    echo "PipeWire virtual microphone created."
}

# Detect audio system
if pgrep -x "pipewire" > /dev/null 2>&1; then
    echo "Detected: PipeWire"
    setup_pipewire
elif pgrep -x "pulseaudio" > /dev/null 2>&1; then
    echo "Detected: PulseAudio"
    setup_pulseaudio
else
    echo "Error: Neither PulseAudio nor PipeWire is running."
    echo "Please start your audio server first."
    exit 1
fi

echo ""
echo "Setup complete!"
echo ""
echo "To verify, run:"
echo "  pactl list sources short | grep RemoteMic"
echo ""
echo "To make this permanent, add the setup to your session startup."
