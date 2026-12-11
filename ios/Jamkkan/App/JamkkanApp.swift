import SwiftUI

@main
struct JamkkanApp: App {
    var body: some Scene {
        WindowGroup {
            RootView()
                .preferredColorScheme(.light)
                .tint(DS.Palette.primary)
        }
    }
}
