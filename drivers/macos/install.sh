#!/bin/bash

# RemoteMic macOS Driver Installer
# Requires root privileges

set -e

DRIVER_NAME="RemoteMicDriver.driver"
DRIVER_PATH="./build/Release/$DRIVER_NAME"
INSTALL_PATH="/Library/Audio/Plug-Ins/HAL"

echo "RemoteMic Virtual Audio Driver Installer"
echo "========================================="

# Check if running as root
if [ "$EUID" -ne 0 ]; then
  echo "Error: Please run as root (sudo ./install.sh)"
  exit 1
fi

# Check if driver exists
if [ ! -d "$DRIVER_PATH" ]; then
  echo "Error: Driver not found at $DRIVER_PATH"
  echo "Please build the driver first with: xcodebuild -project RemoteMicDriver.xcodeproj"
  exit 1
fi

# Create HAL plugins directory if it doesn't exist
if [ ! -d "$INSTALL_PATH" ]; then
  echo "Creating HAL plugins directory..."
  mkdir -p "$INSTALL_PATH"
fi

# Remove existing driver if present
if [ -d "$INSTALL_PATH/$DRIVER_NAME" ]; then
  echo "Removing existing driver..."
  rm -rf "$INSTALL_PATH/$DRIVER_NAME"
fi

# Copy driver
echo "Installing driver to $INSTALL_PATH..."
cp -R "$DRIVER_PATH" "$INSTALL_PATH/"

# Set permissions
echo "Setting permissions..."
chown -R root:wheel "$INSTALL_PATH/$DRIVER_NAME"
chmod -R 755 "$INSTALL_PATH/$DRIVER_NAME"

# Restart CoreAudio
echo "Restarting CoreAudio..."
launchctl kickstart -kp system/com.apple.audio.coreaudiod

echo ""
echo "Installation complete!"
echo "RemoteMic Virtual Mic should now appear in your audio input devices."
echo ""
echo "To verify, run:"
echo "  system_profiler SPAudioDataType | grep RemoteMic"
