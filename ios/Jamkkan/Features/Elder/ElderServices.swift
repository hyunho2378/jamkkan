import AVFoundation
import Observation
import Vision
#if canImport(UIKit)
import UIKit
#endif

#if canImport(UIKit)
/// 화면 사진에서 글자를 읽는다. 기기 안 Vision 글자 인식(한국어)만 쓰고 사진을 밖으로 보내지 않는다.
enum PhotoReader {
    static func recognize(_ data: Data) async -> String {
        guard let image = UIImage(data: data), let cg = image.cgImage else { return "" }
        return await Task.detached(priority: .userInitiated) {
            let request = VNRecognizeTextRequest()
            request.recognitionLevel = .accurate
            request.recognitionLanguages = ["ko-KR", "en-US"]
            request.usesLanguageCorrection = true
            let handler = VNImageRequestHandler(cgImage: cg, orientation: image.cgOrientation)
            do {
                try handler.perform([request])
            } catch {
                return ""
            }
            let lines = (request.results ?? []).compactMap { $0.topCandidates(1).first?.string }
            return lines.joined(separator: "\n")
        }.value
    }
}

private extension UIImage {
    var cgOrientation: CGImagePropertyOrientation {
        switch imageOrientation {
        case .up: .up
        case .down: .down
        case .left: .left
        case .right: .right
        case .upMirrored: .upMirrored
        case .downMirrored: .downMirrored
        case .leftMirrored: .leftMirrored
        case .rightMirrored: .rightMirrored
        @unknown default: .up
        }
    }
}

#endif

/// 판독 결과를 소리로 읽어 준다.
@Observable
final class Speaker: NSObject, AVSpeechSynthesizerDelegate {
    static let shared = Speaker()
    @ObservationIgnored nonisolated(unsafe) private let synth = AVSpeechSynthesizer()
    var speaking = false

    override init() {
        super.init()
        synth.delegate = self
    }

    func toggle(_ a: Analysis) {
        if speaking {
            synth.stopSpeaking(at: .immediate)
            speaking = false
            return
        }
        // 웹 결과 화면 듣기와 같이 판정, 할 일, 요약, 수상한 이유를 읽는다.
        let lines = [a.label, a.inst, a.summary] + a.reasons
        let u = AVSpeechUtterance(string: lines.joined(separator: " "))
        u.voice = AVSpeechSynthesisVoice(language: "ko-KR")
        u.rate = 0.45
        #if os(iOS)
        try? AVAudioSession.sharedInstance().setCategory(.playback, mode: .spokenAudio)
        #endif
        synth.speak(u)
        speaking = true
    }

    func stop() {
        if speaking {
            synth.stopSpeaking(at: .immediate)
            speaking = false
        }
    }

    func speechSynthesizer(_: AVSpeechSynthesizer, didFinish _: AVSpeechUtterance) {
        speaking = false
    }

    func speechSynthesizer(_: AVSpeechSynthesizer, didCancel _: AVSpeechUtterance) {
        speaking = false
    }
}
