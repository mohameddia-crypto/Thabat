#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")/.."
: "${ANDROID_JAR:?Set path to SDK platform android.jar}" "${BUILD_TOOLS:?Set SDK build-tools directory}" "${SIGNING_KEY:?Set keystore path}" "${SIGNING_PASSWORD:?Set keystore password}"
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
mkdir -p "$tmp/assets" "$tmp/classes" "$tmp/dex"
cp *.js *.css *.html *.webmanifest "$tmp/assets"
cp -r icons "$tmp/assets/"
"$BUILD_TOOLS/aapt" package -f -M android/AndroidManifest.xml -I "$ANDROID_JAR" -S android/res -A "$tmp/assets" -F "$tmp/app.apk"
java -m jdk.compiler/com.sun.tools.javac.Main -source 8 -target 8 -bootclasspath "$ANDROID_JAR:$BUILD_TOOLS/core-lambda-stubs.jar" -d "$tmp/classes" android/src/com/thabat/app/*.java
java -m jdk.jartool/sun.tools.jar.Main --create --file "$tmp/classes.jar" -C "$tmp/classes" .
"$BUILD_TOOLS/d8" --min-api 26 --lib "$ANDROID_JAR" --output "$tmp/dex" "$tmp/classes.jar"
(cd "$tmp/dex" && "$BUILD_TOOLS/aapt" add "$tmp/app.apk" classes.dex)
"$BUILD_TOOLS/zipalign" -p -f 4 "$tmp/app.apk" "$tmp/aligned.apk"
"$BUILD_TOOLS/apksigner" sign --ks "$SIGNING_KEY" --ks-key-alias thabat --ks-pass env:SIGNING_PASSWORD --out "${APK_OUT:-Thabat.apk}" "$tmp/aligned.apk"
"$BUILD_TOOLS/apksigner" verify --verbose "${APK_OUT:-Thabat.apk}"
