import Foundation
import WebKit

/// Items 4, 15: reads each signed-in AI's own projects and chat titles through that AI's page on this phone and files them.
/// Only ChatGPT and Claude expose them to a page session; other AIs use the export file picker.
@MainActor
enum AutoPull {
    private static var last: [String: Date] = [:]
    private static let started = Date()

    /// Every AI account on this phone that is signed in and has the "Pull chats and projects" switch on.
    static func targets(force: Bool) -> [AIAccount] {
        AIConnections.shared.accounts.filter { a in
            DoorReader.js(a.provider) != nil && !AIConnections.shared.archived.contains(a.id) && AlertPrefs.shared.on(a.id, "uchats") &&
            (AIConnections.shared.isConnected(a) || OpenTabs.shared.seen.contains(a.id) || force)
        }
    }

    /// Reads one account. Opens its page quietly if it is not loaded yet. Returns a short result line.
    static func pull(_ a: AIAccount, store: Store) async -> String {
        let fresh = WebHub.existing(a.id) == nil
        let v = WebHub.view(for: a)
        if fresh { try? await Task.sleep(nanoseconds: 9_000_000_000) }
        guard let js = DoorReader.js(a.provider) else { return "\(a.label): not readable" }
        var res: Any?
        for _ in 0..<2 {
            res = try? await v.callAsyncJavaScript(js, arguments: [:], in: nil, contentWorld: .page)
            if res != nil { break }
            try? await Task.sleep(nanoseconds: 4_000_000_000)
        }
        guard let s = res as? String, let r = DoorReader.decode(s) else { return "\(a.label): could not read the page yet. Open it once, then try again." }
        if r.err == "signin" { return "\(a.label): not signed in on this phone. Open it and sign in." }
        if let e = r.err { return "\(a.label): \(e)" }
        let projects = (r.projects ?? []).compactMap { x -> ProjectImport.Found? in
            let n = (x.name ?? "").trimmingCharacters(in: .whitespacesAndNewlines)
            return n.isEmpty ? nil : ProjectImport.Found(name: n, about: x.about ?? "")
        }
        let src = a.label == a.platformName ? a.platformName : a.platformName + " " + a.label
        return "\(a.label): " + DoorFiler.file(store, source: src, projects: projects, chats: r.chats ?? [])
    }

    /// Button: do it now for every account and say what happened.
    static func runNow(store: Store) async -> String {
        let t = targets(force: true)
        if t.isEmpty { return "No ChatGPT or Claude account found. Add one with the + and sign in, then try again." }
        var lines: [String] = []
        for a in t { last[a.id] = Date(); lines.append(await pull(a, store: store)) }
        return lines.joined(separator: "\n")
    }

    /// Background: every 10 minutes while the app is open.
    static func run(store: Store) async {
        guard store.user != nil, Date().timeIntervalSince(started) > 20 else { return }
        for a in targets(force: false) {
            if let t = last[a.id], Date().timeIntervalSince(t) < 600 { continue }
            last[a.id] = Date()
            _ = await pull(a, store: store)
        }
    }
}
