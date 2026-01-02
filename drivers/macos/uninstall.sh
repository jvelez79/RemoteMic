#!/bin/bash

# RemoteMic macOS Driver Uninstaller
# Requires root privileges

set -e

DRIVER_NAME="RemoteMicDriver.driver"
INSTALL_PATH="/Library/Audio/Plug-Ins/HAL"

echo "RemoteMic Virtual Audio Driver Uninstaller"
echo "==========================================="

# Check if running as root
if [ "$EUID" -ne 0 ]; then
  echo "Error: Please run as root (sudo ./uninstall.sh)"
  exit 1
fi

# Check if driver is installed
if [ ! -d "$INSTALL_PATH/$DRIVER_NAME" ]; then
  echo "RemoteMic driver is not installed."
  exit 0
fi

# Remove driver
echo "Removing driver..."
rm -rf "$INSTALL_PATH/$DRIVER_NAME"

# Restart CoreAudio
echo "Restarting CoreAudio..."
launchctl kickstart -kp system/com.apple.audio.coreaudiod

echo ""
echo "Uninstallation complete!"
echo "RemoteMic Virtual Mic has been removed."
