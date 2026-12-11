import SwiftUI

/// 화면 이름과 실제 화면을 잇는다. 화면 묶음마다 자기 폴더(Features/...)에 View를 둔다.
enum ScreenRegistry {
    @ViewBuilder
    static func root(for tab: Tab) -> some View {
        switch tab {
        case .check: CheckHomeView()
        case .done: DoneListView()
        case .history: HistoryView()
        case .family: FamilyListView()
        }
    }

    @ViewBuilder
    static func view(for route: Route) -> some View {
        switch route {
        case let .result(a): ResultView(analysis: a)
        case let .doneDetail(id): DoneDetailView(id: id)
        case let .familyDetail(id): FamilyDetailView(id: id)
        }
    }
}
