#!/bin/bash

# RemoteMic Linux Virtual Audio Removal
# Works with PulseAudio and PipeWire

set -e

echo "RemoteMic Virtual Audio Removal for Linux"
echo "=========================================="

# Function to remove from PulseAudio
remove_pulseaudio() {
    echo "Removing from PulseAudio..."

    # Get module IDs
    VIRTUAL_SOURCE_ID=$(pactl list short modules 2>/dev/null | grep "module-virtual-source.*RemoteMic" | cut -f1)
    NULL_SINK_ID=$(pactl list short modules 2>/dev/null | grep "module-null-sink.*RemoteMic" | cut -f1)

    # Unload virtual source first
    if [ -n "$VIRTUAL_SOURCE_ID" ]; then
        pactl unload-module "$VIRTUAL_SOURCE_ID"
        echo "Unloaded virtual source module."
    fi

    # Unload null sink
    if [ -n "$NULL_SINK_ID" ]; then
        pactl unload-module "$NULL_SINK_ID"
        echo "Unloaded null sink module."
    fi

    if [ -z "$VIRTUAL_SOURCE_ID" ] && [ -z "$NULL_SINK_ID" ]; then
        echo "RemoteMic modules not found."
    fi
}

# Function to remove from PipeWire
remove_pipewire() {
    echo "Removing from PipeWire..."

    # Find and destroy the node
    NODE_ID=$(pw-cli list-objects 2>/dev/null | grep -B5 "RemoteMic" | grep "id:" | head -1 | awk '{print $2}' | tr -d ',')

    if [ -n "$NODE_ID" ]; then
        pw-cli destroy "$NODE_ID"
        echo "Destroyed PipeWire node."
    else
        echo "RemoteMic node not found."
    fi
}

# Detect audio system
if pgrep -x "pipewire" > /dev/null 2>&1; then
    echo "Detected: PipeWire"
    remove_pipewire
elif pgrep -x "pulseaudio" > /dev/null 2>&1; then
    echo "Detected: PulseAudio"
    remove_pulseaudio
else
    echo "Error: Neither PulseAudio nor PipeWire is running."
    exit 1
fi

echo ""
echo "Removal complete!"
