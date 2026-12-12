# 安卓离线试玩版

APK 使用系统 WebView 和随包资源。启动地址映射到应用资源目录，没有后台服务器。清单未申请联网、存储或位置权限。网页存档保存在应用自己的 WebView 数据中。请使用相同应用 ID 和签名证书更新安装。

## 构建

在装有 JDK 17、Android SDK Platform 35、Build Tools 35.0.0 和 Node.js 24 的 Linux 环境中，设置 `ANDROID_HOME`，然后在仓库根目录运行。

```sh
node tools/test.mjs
bash .packaging/android/build.sh
```

构建脚本从环境变量 `SIGNING_BUNDLE` 读取 PKCS#12 签名材料。格式为无句点的密码、一个英文句点、无换行的证书库 Base64 内容，密钥别名为 `dewfall`。仓库预览密钥保存在 GitHub Actions Secret `DEWFALL_FRONTIERS_PREVIEW_KEYSTORE` 中。请在受信任的打包步骤注入该变量。不要将证书库、密码或变量值写入源码、日志或公开附件。

脚本输出 `Dewfall-Slime-Android.apk` 和对应的 SHA-256 文件，验证签名、对齐与每个内置网页文件的内容。应用版本和编号见 `AndroidManifest.xml`。下次发布时递增 versionCode。

## 验收

- `node tests/mobile-input.mjs` 单独测试双指、轻推、滑出、取消、应用失焦和键盘。
- `bash .packaging/android/smoke.sh` 在已启动的 Android 15 Google APIs 模拟器里安装并测试。使用 adb、Python 3 和 Pillow 或 ImageMagick。测试用启动参数只在匹配的 Google 模拟器上启用 WebView 调试。真实手机不需要开发者模式。
- 在首页进入回声森林，选择史莱姆，确认战斗计时、滑动、闪避冷却和暂停恢复。截图保存在 `artifacts/android/`。
- [签名与安装测试](https://github.com/BuMingYuanLi/dewfall-slime/actions/runs/49002184849) 和 [五种横屏尺寸的双指检查](https://github.com/BuMingYuanLi/dewfall-slime/actions/runs/49002339866) 覆盖本次预览包。模拟器结果无法说明每台手机的帧率、触控延迟或厂商手势兼容性。

上一版[地形与平衡报告](../../docs/地形与平衡.md)记录了当时的固定输入模拟。此版轻推摇杆时也可完整闪避，部分模拟路线的实际移动距离会改变。
