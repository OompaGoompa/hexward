#import <UIKit/UIKit.h>
#import <WebKit/WebKit.h>

@interface GameApp : UIResponder <UIApplicationDelegate>
@end
@implementation GameApp
- (BOOL)application:(UIApplication *)application didFinishLaunchingWithOptions:(NSDictionary *)options {
    return YES;
}
@end

@interface GameScene : UIResponder <UIWindowSceneDelegate, WKScriptMessageHandler, WKNavigationDelegate>
@property(nonatomic,strong) UIWindow *window;
@property(nonatomic,strong) WKWebView *game;
@property(nonatomic,strong) UILabel *status;
@end
@implementation GameScene
- (void)scene:(UIScene *)scene willConnectToSession:(UISceneSession *)session options:(UISceneConnectionOptions *)options {
    if (![scene isKindOfClass:[UIWindowScene class]]) return;
    self.window = [[UIWindow alloc] initWithWindowScene:(UIWindowScene *)scene];
    self.window.overrideUserInterfaceStyle = UIUserInterfaceStyleDark;
    UIViewController *root = [[UIViewController alloc] init];
    self.window.rootViewController = root;
    root.view.backgroundColor = [UIColor colorWithRed:0.047 green:0.094 blue:0.149 alpha:1.0];
    self.status = [[UILabel alloc] initWithFrame:root.view.bounds];
    self.status.autoresizingMask = UIViewAutoresizingFlexibleWidth | UIViewAutoresizingFlexibleHeight;
    self.status.textAlignment = NSTextAlignmentCenter;
    self.status.numberOfLines = 0;
    self.status.textColor = [UIColor colorWithRed:0.38 green:1 blue:0.79 alpha:1];
    self.status.text = @"HEXWARD  /  421\nOpening game…";
    [root.view addSubview:self.status];
    [self.window makeKeyAndVisible];
    [self performSelector:@selector(startGame) withObject:nil afterDelay:0.1];
}
- (void)startGame {
    UIView *container = self.window.rootViewController.view;
    if (!container || self.game) return;
    WKWebViewConfiguration *config = [[WKWebViewConfiguration alloc] init];
    [config.userContentController addScriptMessageHandler:self name:@"shareExercise"];
    WKWebView *game = [[WKWebView alloc] initWithFrame:container.bounds configuration:config];
    self.game = game;
    game.autoresizingMask = 18;
    game.navigationDelegate = self;
    game.scrollView.contentInsetAdjustmentBehavior = UIScrollViewContentInsetAdjustmentNever;
    game.scrollView.bounces = NO;
    game.opaque = NO;
    game.backgroundColor = [UIColor colorWithRed:0.047 green:0.094 blue:0.149 alpha:1.0];
    [container addSubview:game];
    [container bringSubviewToFront:self.status];
    self.status.backgroundColor = container.backgroundColor;
    NSURL *folder = [[[NSBundle mainBundle] resourceURL] URLByAppendingPathComponent:@"Game" isDirectory:YES];
    [game loadFileURL:[folder URLByAppendingPathComponent:@"index.html"] allowingReadAccessToURL:folder];
}
- (void)webView:(WKWebView *)view decidePolicyForNavigationAction:(WKNavigationAction *)action decisionHandler:(void (^)(WKNavigationActionPolicy))decide {
    NSURL *url = action.request.URL;
    if (url.isFileURL) { decide(WKNavigationActionPolicyAllow); return; }
    if ([url.scheme isEqualToString:@"https"] && !action.targetFrame) {
        [[UIApplication sharedApplication] openURL:url options:[NSDictionary dictionary] completionHandler:nil];
    }
    decide(WKNavigationActionPolicyCancel);
}
- (void)showFailure:(NSString *)message {
    self.status.text = message;
    self.status.hidden = NO;
}
- (void)webView:(WKWebView *)view didFailProvisionalNavigation:(WKNavigation *)navigation withError:(NSError *)error {
    [self showFailure:@"HEXWARD  /  421-A\nGame files could not be opened."];
}
- (void)webView:(WKWebView *)view didFailNavigation:(WKNavigation *)navigation withError:(NSError *)error {
    [self showFailure:@"HEXWARD  /  421-B\nGame loading was interrupted."];
}
- (void)webViewWebContentProcessDidTerminate:(WKWebView *)view {
    [self showFailure:@"HEXWARD  /  421-C\nWebKit stopped. Reopen Hexward."];
}
- (void)webView:(WKWebView *)view didFinishNavigation:(WKNavigation *)navigation {
    [view evaluateJavaScript:@"!!document.querySelector('#start button, #oc, #app button')" completionHandler:^(id result, NSError *error) {
        if (view != self.game) return;
        if (error || ![result boolValue]) {
            [self showFailure:@"HEXWARD  /  421-D\nThe game menu did not start."];
            return;
        }
        self.status.hidden = YES;
#if TARGET_OS_SIMULATOR
        [@"ready" writeToFile:[NSTemporaryDirectory() stringByAppendingPathComponent:@"hexward-ready"] atomically:YES encoding:NSUTF8StringEncoding error:NULL];
#endif
    }];
}
- (void)userContentController:(WKUserContentController *)controller didReceiveScriptMessage:(WKScriptMessage *)message {
    if (!message.frameInfo.isMainFrame || ![message.body isKindOfClass:[NSDictionary class]]) return;
    NSDictionary *body = message.body;
    NSString *name = [body objectForKey:@"file"];
    NSString *payload = [body objectForKey:@"data"];
    if (![name isKindOfClass:[NSString class]] || ![payload isKindOfClass:[NSString class]] ||
        ![name isEqualToString:name.lastPathComponent] || name.length == 0 || name.length > 120 ||
        [name hasPrefix:@"."] || payload.length > 16777216) return;
    NSData *data = [[NSData alloc] initWithBase64EncodedString:payload options:0];
    if (!data) return;
    NSURL *tmp = [NSURL fileURLWithPath:NSTemporaryDirectory() isDirectory:YES];
    NSURL *file = [tmp URLByAppendingPathComponent:name];
    UIViewController *root = self.window.rootViewController;
    if (root.presentedViewController || ![data writeToURL:file atomically:YES]) return;
    UIActivityViewController *share = [[UIActivityViewController alloc] initWithActivityItems:@[file] applicationActivities:nil];
    share.popoverPresentationController.sourceView = root.view;
    share.popoverPresentationController.sourceRect = (CGRect){{12,40},{1,1}};
    [root presentViewController:share animated:YES completion:nil];
}
- (void)sceneDidDisconnect:(UIScene *)scene {
    [self.game.configuration.userContentController removeScriptMessageHandlerForName:@"shareExercise"];
    self.game.navigationDelegate = nil;
    self.game = nil;
    self.status = nil;
    self.window = nil;
}
@end

int main(int argc, char **argv) {
    @autoreleasepool { return UIApplicationMain(argc, argv, nil, @"GameApp"); }
}
