# 安卓离线试玩版

APK 使用系统 WebView 和随包资源。启动地址映射到应用资源目录，没有后台服务器。清单未申请联网、存储或位置权限。网页存档保存在应用自己的 WebView 数据中。本次使用独立包名 `com.bumingyuanli.dewfall.preview`。可以和 `com.bumingyuanli.dewfall.frontiers` 共存，两版分别保存进度。

## 构建

在装有 JDK 17、Android SDK Platform 35、Build Tools 35.0.0 和 Node.js 24 的 Linux 环境中，设置 `ANDROID_HOME`，然后在仓库根目录运行。

```sh
node tools/test.mjs
bash .packaging/android/build.sh
```

构建脚本从环境变量 `SIGNING_BUNDLE` 读取 PKCS#12 签名材料。格式为无句点的密码、一个英文句点、无换行的证书库 Base64 内容，密钥别名为 `dewfall`。仓库预览密钥保存在 GitHub Actions Secret `DEWFALL_FRONTIERS_PREVIEW_KEYSTORE` 中。请在受信任的打包步骤注入该变量。不要将证书库、密码或变量值写入源码、日志或公开附件。

脚本输出 `Dewfall-Slime-Android.apk` 和对应的 SHA-256 文件，验证签名、对齐与每个内置网页文件的内容。打包时略过仓库中的旧版首领序列帧。应用版本和编号见 `AndroidManifest.xml`。下次发布时递增 versionCode。

## 验收

- `node tests/mobile-input.mjs` 单独测试双指、轻推、滑出、取消、应用失焦和键盘。
- `bash .packaging/android/smoke.sh` 在已启动的 Android 14 或 15 Google APIs 模拟器里安装并测试。使用 adb、Python 3 和 Pillow 或 ImageMagick。测试用启动参数只在匹配的 Google 模拟器上启用 WebView 调试。真实手机不需要开发者模式。
- 当目录中有 `previous.apk` 和 `preview1.apk` 时，先安装旧版和试玩 1，再原地更新到试玩 2，检查版本号和双包共存。
- 在首页进入回声森林，检查 14 位角色并选择魔王兔，手动启动王权，确认战斗计时、滑动、闪避冷却和暂停恢复。截图保存在 `artifacts/android/`。
- [本版测试](https://github.com/BuMingYuanLi/dewfall-slime/actions/runs/49012598676)、[安卓 14 触控](https://github.com/BuMingYuanLi/dewfall-slime/actions/runs/49013267935)、[安卓 15 覆盖安装](https://github.com/BuMingYuanLi/dewfall-slime/actions/runs/49013582665)和[画面记录](../../docs/playtest/README.md)包含浏览器触控、安卓打包、模拟器实测。具体手机的触控延迟和帧率还需实机验证。


打包任务中的默认 Android 15 模拟器曾发生 adb 断连。上面的安卓 14 和安卓 15 独立任务直接安装原任务生成的相同 APK，分别复测了触控和更新。模拟器表现不能代表每台手机。
