import SwiftUI

/// 앱 시작: 아래 탭 네 개와 탭마다 따로 쌓이는 화면.
struct RootView: View {
    @State private var router = Router()

    var body: some View {
        TabView(selection: $router.tab) {
            stack(.check, path: $router.checkPath)
            stack(.done, path: $router.donePath)
            stack(.history, path: $router.historyPath)
            stack(.family, path: $router.familyPath)
                .badge(router.requests.filter { $0.reply == nil }.count)
        }
        .environment(router)
        .onAppear(perform: applyLaunchScreen)
    }

    private func stack(_ tab: Tab, path: Binding<[Route]>) -> some View {
        NavigationStack(path: path) {
            ScreenRegistry.root(for: tab)
                .navigationDestination(for: Route.self) { ScreenRegistry.view(for: $0) }
        }
        .tabItem { Label(tab.title, systemImage: tab.symbol) }
        .tag(tab)
    }

    private func applyLaunchScreen() {
        guard let s = Router.launchScreen() else { return }
        switch s {
        case .home: router.tab = .check
        case .homeFilled: router.draft = Samples.text("family")
        case .resultDanger: router.check(Samples.text("parcel"))
        case .resultOK: router.check(Samples.text("real-parcel"))
        case .done: router.tab = .done
        case .doneDetail:
            router.tab = .done
            router.donePath = [.doneDetail("entered")]
        case .history: router.tab = .history
        case .familyList: router.tab = .family
        case .familyDetail:
            router.tab = .family
            if let first = router.requests.first { router.familyPath = [.familyDetail(first.id)] }
        }
    }
}
