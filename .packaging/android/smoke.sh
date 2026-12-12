#!/usr/bin/env bash
# 从仓库根目录执行。只在 Android 模拟器中运行。
set -euo pipefail
cd "$(dirname "$0")/../.."
apk=Dewfall-Slime-Android.apk
pkg=com.bumingyuanli.dewfall.preview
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
adb shell wm size 720x1600
adb shell wm density 320
# 避免首次启动的桌面引导浮层截获实际输入。
adb shell settings put secure user_setup_complete 1
adb shell settings put global device_provisioned 1
adb shell settings put system accelerometer_rotation 0
adb shell settings put system user_rotation 1
# 试玩版与旧版并存，使用不同包名和独立存档。
if [[ -e previous.apk ]]; then
  adb install previous.apk
fi
if [[ -e preview1.apk ]]; then
  adb install preview1.apk
  adb shell dumpsys package "$pkg" | grep versionName=0.2.0-preview.1
fi
if [[ -e preview6.apk ]]; then
  adb install -r preview6.apk
  adb shell dumpsys package "$pkg" | grep versionName=0.2.0-preview.6
elif [[ -e preview5.apk ]]; then
  adb install -r preview5.apk
  adb shell dumpsys package "$pkg" | grep versionName=0.2.0-preview.5
elif [[ -e preview4.apk ]]; then
  adb install -r preview4.apk
  adb shell dumpsys package "$pkg" | grep versionName=0.2.0-preview.4
elif [[ -e preview3.apk ]]; then
  adb install -r preview3.apk
  adb shell dumpsys package "$pkg" | grep versionName=0.2.0-preview.3
elif [[ -e preview2.apk ]]; then
  adb install -r preview2.apk
  adb shell dumpsys package "$pkg" | grep versionName=0.2.0-preview.2
fi
adb install -r -t "$apk"
adb shell dumpsys package "$pkg" | grep versionName=0.2.0-preview.7
if [[ -e previous.apk ]]; then
  adb shell pm path com.bumingyuanli.dewfall.frontiers
  adb shell pm path "$pkg"
  echo 'PASS both packages installed'
fi
adb shell am force-stop com.google.android.apps.nexuslauncher || true
adb logcat -c
adb shell am start -W -S --es emulatorTest 1 -n "$pkg/.MainActivity"
sleep 9
adb shell dumpsys window | grep -E 'mCurrentFocus|mFocusedApp' || true
if ! python3 -u .packaging/android/smoke.py; then
  timeout 10 adb shell dumpsys window | grep -E 'mCurrentFocus|mFocusedApp' || true
  timeout 10 adb logcat -d -t 100 Chromium:E chromium:E AndroidRuntime:E ActivityManager:W '*:S' || true
  exit 1
fi
