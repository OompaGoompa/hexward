"""Stage the offline game for a device or simulator build."""
from pathlib import Path
import base64, re, plistlib, subprocess, sys
repo = Path(__file__).resolve().parents[1]
destination = Path(sys.argv[1])
sim = sys.argv[2] == "iphonesimulator"
destination.mkdir(parents=True, exist_ok=True)
payload = {}
def add(name,content):
    assert name not in payload and '..' not in name
    payload[name] = content if isinstance(content,bytes) else content.encode("utf-8")
icons={'AppIcon20x20@2x':40,'AppIcon20x20@3x':60,'AppIcon29x29@2x':58,
       'AppIcon29x29@3x':87,'AppIcon40x40@2x':80,'AppIcon40x40@3x':120,
       'AppIcon60x60@2x':120,'AppIcon60x60@3x':180}
for filename,size in icons.items():
    subprocess.run(["sips", "-z", str(size), str(size), str(repo/"ios/Icon.png"), "--out", str(destination/(filename+".png"))], check=True)
bases=['AppIcon60x60','AppIcon40x40','AppIcon29x29','AppIcon20x20']
info = dict(
    CFBundleDisplayName="Hexward",CFBundleName="Hexward",CFBundleExecutable="Hexward",
    CFBundlePackageType="APPL",CFBundleIdentifier="com.oompagoompa.hexward",
    CFBundleShortVersionString="4.2.2",CFBundleVersion="422",CFBundleDevelopmentRegion="en",
    CFBundleInfoDictionaryVersion="6.0",CFBundleSupportedPlatforms=["iPhoneSimulator" if sim else "iPhoneOS"],
    MinimumOSVersion="15.0",LSRequiresIPhoneOS=True,UIDeviceFamily=[1],
    UIRequiredDeviceCapabilities=["arm64"],UISupportedInterfaceOrientations=["UIInterfaceOrientationPortrait"],
    UIUserInterfaceStyle="Dark",UIStatusBarStyle="UIStatusBarStyleLightContent",UILaunchScreen={},
    CFBundleIconFiles=bases,CFBundleIcons={"CFBundlePrimaryIcon":{"CFBundleIconFiles":bases,"UIPrerenderedIcon":True}},
    UIApplicationSceneManifest=dict(UIApplicationSupportsMultipleScenes=False,
        UISceneConfigurations={"UIWindowSceneSessionRoleApplication":[dict(
            UISceneConfigurationName="Hexward",UISceneClassName="UIWindowScene",UISceneDelegateClassName="GameScene")]}))
add("Info.plist",plistlib.dumps(info,fmt=plistlib.FMT_BINARY))

add("PkgInfo",b'APPL????')
add("Game/LICENSE",(repo/"LICENSE").read_bytes())
page=(repo/'index.html').read_text(encoding="utf-8")
scripts=re.findall(r'<script src="([^"]+)"',page)
assert len(scripts)==len(set(scripts))>0
for name in scripts:
    data=(repo/name).read_bytes()
    if name=='js/hexos.js':
        marker=b'function download(name, content, type) {'
        assert data.count(marker)==1
        data=data.replace(marker,marker+b'\n    if (window.hexwardShare) return window.hexwardShare(name, new Blob([content], {type}));')
    add("Game/"+name,data)
add("Game/ios.js",(repo/"ios/ios.js").read_bytes())
add("Game/index.html",page.replace('<script src="js/py.js">','<script src="ios.js"></script>\n<script src="js/py.js">'))
font=base64.b64encode((repo/'font/hexward.ttf').read_bytes())
css=(repo/"css/style.css").read_bytes().replace(b'../font/hexward.ttf',b'data:font/ttf;base64,'+font)
assert font in css
add("Game/css/style.css",css)
add("Game/manifest.webmanifest",(repo/"manifest.webmanifest").read_bytes())
for n in (180,192,512):
    add("Game/icons/icon-%d.png"%n,(repo/'icons'/f'icon-{n}.png').read_bytes())

for name,data in payload.items():
    path = destination / name
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(data)
