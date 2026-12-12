#!/usr/bin/env bash
# 从仓库根目录执行。只在 Android 模拟器中运行。
set -euo pipefail
cd "$(dirname "$0")/../.."
apk=Dewfall-Slime-Android.apk
pkg=com.bumingyuanli.dewfall.frontiers
mkdir -p artifacts/android
adb wait-for-device
[[ "$(adb shell getprop ro.kernel.qemu | tr -d '\r')" == 1 ||
   "$(adb shell getprop ro.boot.qemu | tr -d '\r')" == 1 ]] || {
  echo "This test requires an emulator." >&2
  exit 1
}
adb shell input keyevent KEYCODE_WAKEUP
adb shell wm dismiss-keyguard
adb shell settings put secure immersive_mode_confirmations confirmed
adb shell settings put system accelerometer_rotation 0
adb shell settings put system user_rotation 1
adb install -r -t "$apk"
adb logcat -c
adb shell am start -W -S --es emulatorTest 1 -n "$pkg/.MainActivity"
if ! python3 -u .packaging/android/smoke.py; then
  adb shell dumpsys window | grep -E 'mCurrentFocus|mFocusedApp' || true
  adb logcat -d -t 100 Chromium:E chromium:E AndroidRuntime:E ActivityManager:W '*:S' || true
  exit 1
fi
