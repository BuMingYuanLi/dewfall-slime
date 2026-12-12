#!/usr/bin/env bash
# 需要 JDK 17 与 Android SDK 35，无第三方运行库。
set -euo pipefail
cd "$(dirname "$0")/../.."
b="$ANDROID_HOME/build-tools/35.0.0"
platform="$ANDROID_HOME/platforms/android-35/android.jar"
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
sourceDir=.packaging/android
out=Dewfall-Slime-Android.apk
mkdir -p "$work"/{res/drawable-nodpi,www,classes,dex}
# 旧版首领序列帧归档仍在仓库。试玩版的动作直接用几何关节生成。
tar --exclude=assets/actors/frames -cf - index.html assets src | tar -xf - -C "$work/www"
cp assets/actors/player/slime.png "$work/res/drawable-nodpi/slime.png"
"$b/aapt2" compile --dir "$work/res" -o "$work/res.zip"
"$b/aapt2" link -o "$work/base.apk" --manifest "$sourceDir/AndroidManifest.xml" -I "$platform" -A "$work/www" -0 mp3 -0 wav -0 png -0 webp "$work/res.zip"
javac --release 8 -classpath "$platform" -encoding UTF-8 -d "$work/classes" "$sourceDir/MainActivity.java"
jar cf "$work/code.jar" -C "$work/classes" .
"$b/d8" --min-api 26 --release --lib "$platform" --output "$work/dex" "$work/code.jar"
(cd "$work/dex" && zip -q -0 "$work/base.apk" classes.dex)
"$b/zipalign" -f -p 4 "$work/base.apk" "$work/aligned.apk"
[[ -n "${SIGNING_BUNDLE:-}" ]] || { echo 'Missing signing configuration'; exit 1; }
umask 077
export KS_PASS="${SIGNING_BUNDLE%%.*}"
printf %s "${SIGNING_BUNDLE#*.}" | base64 -d > "$work/key.p12"
unset SIGNING_BUNDLE
"$b/apksigner" sign --ks "$work/key.p12" --ks-pass env:KS_PASS --ks-key-alias dewfall --out "$out" "$work/aligned.apk"
unset KS_PASS
"$b/apksigner" verify --verbose --print-certs "$out"
"$b/zipalign" -c -p 4 "$out"
"$b/aapt" dump badging "$out" | sed -n '1,16p'
python3 - "$out" <<'PY'
import pathlib,sys,zipfile
apk=zipfile.ZipFile(sys.argv[1])
entries={p for p in apk.namelist() if p.startswith('assets/') and not p.endswith('/')}
web=[pathlib.Path('index.html')]+[p for d in ['src','assets'] for p in pathlib.Path(d).rglob('*') if p.is_file() and not p.is_relative_to('assets/actors/frames')]
for file in web:
    assert apk.read('assets/'+str(file))==file.read_bytes(),file
assert len(web)==len(entries)
print("APK content verified:",len(web),"game files.")
PY
sha256sum "$out" | tee "$out.sha256"
