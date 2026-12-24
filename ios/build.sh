#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p build
build() {
    sdk="$1"
    target="$2"
    app="$3"
    python3 ios/stage.py "$app" "$sdk"
    xcrun --sdk "$sdk" clang -target "$target" -isysroot "$(xcrun --sdk "$sdk" --show-sdk-path)" \
      -Os -fobjc-arc -fblocks -Wall -framework Foundation -framework UIKit -framework WebKit \
      ios/Hexward.m -o "$app/Hexward"
    plutil -lint "$app/Info.plist"
    xcrun vtool -show-build "$app/Hexward"
    otool -L "$app/Hexward"
}
build iphoneos arm64-apple-ios15.0 build/Payload/Hexward.app
build iphonesimulator "$(uname -m)-apple-ios15.0-simulator" build/Hexward.app
codesign --force --sign - build/Hexward.app
device=$(xcrun simctl list devices available -j | python3 -c '
import json,sys
devices = json.load(sys.stdin)["devices"]
phones = [d for runtime in sorted(devices,reverse=True) if ".iOS-" in runtime
          for d in devices[runtime] if "iPhone" in d["name"]]
phone = next((d for d in phones if "Pro Max" in d["name"]),phones[0])
print(phone["name"],file=sys.stderr)
print(phone["udid"])')
xcrun simctl bootstatus "$device" -b
xcrun simctl install "$device" build/Hexward.app
id=com.oompagoompa.hexward
data=$(xcrun simctl get_app_container "$device" "$id" data)
xcrun simctl launch "$device" "$id"
for i in {1..60}; do
    if test -s "$data/tmp/hexward-ready"; then
        echo "WebKit rendered game controls in the simulator."
        (cd build && /usr/bin/zip -qr Hexward-4.2.1-Unsigned.ipa Payload)
        unzip -tq build/Hexward-4.2.1-Unsigned.ipa
        shasum -a 256 build/Hexward-4.2.1-Unsigned.ipa
        exit 0
    fi
    sleep 1
done
echo "Hexward failed to display its game controls."
exit 1
