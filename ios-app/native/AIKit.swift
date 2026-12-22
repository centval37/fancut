import UIKit
import Capacitor
import Vision
import AVFoundation
import Speech
import CoreImage
#if canImport(FoundationModels)
import FoundationModels
#endif

/// Umacut's free AI add-on. Everything runs on the phone with Apple's own tools, no paid service:
/// - cutout: Vision lifts the subject (person, pet, product…) out of a photo (iOS 17+)
/// - write: the built-in Apple model writes hooks, titles and captions (iPhone 15 Pro and newer, iOS 26+)
/// - voices / speak: Apple voices read text out loud and save it as a sound file
/// - shareData: hands a finished file (like a WAV) to the share sheet
@objc(UmaAIPlugin)
public class UmaAIPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "UmaAIPlugin"
    public let jsName = "UmaAI"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "info", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "cutout", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "write", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "voices", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "speak", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "shareData", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "screenGuard", returnType: CAPPluginReturnPromise)
    ]
    private var synth: AVSpeechSynthesizer?

    // ---------- screen recording: allowed or covered (set from the Pro state on the web side) ----------
    @objc func screenGuard(_ call: CAPPluginCall) {
        UserDefaults.standard.set(call.getBool("allow") ?? false, forKey: "umaRecOK")
        NotificationCenter.default.post(name: Notification.Name("UmaScreenGuard"), object: nil)
        call.resolve()
    }

    // ---------- what this phone can do ----------
    @objc func info(_ call: CAPPluginCall) {
        var cut = false
        if #available(iOS 17.0, *) { cut = true }
        call.resolve(["cutout": cut, "writer": UmaAIPlugin.writerState(), "voices": true])
    }

    static func writerState() -> String {
        #if canImport(FoundationModels)
        if #available(iOS 26.0, *) {
            switch SystemLanguageModel.default.availability {
            case .available: return "ready"
            case .unavailable(.deviceNotEligible): return "device"
            case .unavailable(.appleIntelligenceNotEnabled): return "off"
            case .unavailable(.modelNotReady): return "downloading"
            default: return "unavailable"
            }
        }
        #endif
        return "old"
    }

    // ---------- cut the subject out of a photo ----------
    @objc func cutout(_ call: CAPPluginCall) {
        guard #available(iOS 17.0, *) else { call.reject("unsupported"); return }
        guard let b64 = call.getString("data"), let data = Data(base64Encoded: b64),
              let img = UIImage(data: data), let cg = img.cgImage else { call.reject("bad image"); return }
        DispatchQueue.global(qos: .userInitiated).async {
            do {
                let req = VNGenerateForegroundInstanceMaskRequest()
                let handler = VNImageRequestHandler(cgImage: cg, orientation: .up, options: [:])
                try handler.perform([req])
                guard let obs = req.results?.first, !obs.allInstances.isEmpty else { call.reject("nothing found"); return }
                let buf = try obs.generateMaskedImage(ofInstances: obs.allInstances, from: handler, croppedToInstancesExtent: false)
                let ci = CIImage(cvPixelBuffer: buf)
                let ctx = CIContext()
                guard let out = ctx.createCGImage(ci, from: ci.extent),
                      let png = UIImage(cgImage: out).pngData() else { call.reject("failed"); return }
                call.resolve(["png": png.base64EncodedString()])
            } catch {
                call.reject(error.localizedDescription)
            }
        }
    }

    // ---------- the built-in Apple model writes text ----------
    @objc func write(_ call: CAPPluginCall) {
        let prompt = call.getString("prompt") ?? ""
        let instructions = call.getString("instructions") ?? ""
        let temperature = call.getDouble("temperature") ?? 0.8
        #if canImport(FoundationModels)
        if #available(iOS 26.0, *) {
            guard SystemLanguageModel.default.isAvailable else { call.reject(UmaAIPlugin.writerState()); return }
            Task {
                do {
                    let session = LanguageModelSession(instructions: instructions)
                    let response = try await session.respond(to: prompt, options: GenerationOptions(temperature: temperature))
                    call.resolve(["text": response.content])
                } catch {
                    call.reject(error.localizedDescription)
                }
            }
            return
        }
        #endif
        call.reject("old")
    }

    // ---------- Apple voices ----------
    @objc func voices(_ call: CAPPluginCall) {
        let lang = call.getString("lang") ?? "en"
        var list: [JSValue] = []
        for v in AVSpeechSynthesisVoice.speechVoices() where v.language.hasPrefix(lang) {
            var q = "default"
            if v.quality == .enhanced { q = "enhanced" }
            if #available(iOS 16.0, *) { if v.quality == .premium { q = "premium" } }
            list.append(["id": v.identifier, "name": v.name, "lang": v.language, "quality": q] as JSObject)
        }
        call.resolve(["voices": list])
    }

    /// Reads the text with an Apple voice and returns the sound as a WAV file (base64).
    @objc func speak(_ call: CAPPluginCall) {
        guard let text = call.getString("text"), !text.isEmpty else { call.reject("no text"); return }
        let u = AVSpeechUtterance(string: text)
        if let id = call.getString("voice"), !id.isEmpty, let v = AVSpeechSynthesisVoice(identifier: id) {
            u.voice = v
        } else {
            u.voice = AVSpeechSynthesisVoice(language: call.getString("lang") ?? "en-US")
        }
        let rate = call.getDouble("rate") ?? Double(AVSpeechUtteranceDefaultSpeechRate)
        u.rate = Float(min(max(rate, Double(AVSpeechUtteranceMinimumSpeechRate)), Double(AVSpeechUtteranceMaximumSpeechRate)))
        u.pitchMultiplier = Float(call.getDouble("pitch") ?? 1.0)
        let url = FileManager.default.temporaryDirectory.appendingPathComponent(UUID().uuidString + ".wav")
        let s = AVSpeechSynthesizer()
        synth = s
        var file: AVAudioFile?
        var done = false
        var wrote = false
        s.write(u) { [weak self] buffer in
            if done { return }
            guard let pcm = buffer as? AVAudioPCMBuffer else { return }
            if pcm.frameLength == 0 {
                done = true
                file = nil   // closes the file
                self?.synth = nil
                guard wrote, let data = try? Data(contentsOf: url) else { call.reject("no sound"); return }
                try? FileManager.default.removeItem(at: url)
                call.resolve(["data": data.base64EncodedString()])
                return
            }
            do {
                if file == nil {
                    file = try AVAudioFile(forWriting: url, settings: pcm.format.settings,
                                           commonFormat: pcm.format.commonFormat, interleaved: pcm.format.isInterleaved)
                }
                try file?.write(from: pcm)
                wrote = true
            } catch {
                done = true
                file = nil
                self?.synth = nil
                call.reject(error.localizedDescription)
            }
        }
    }

    // ---------- share a finished file (sound files can't go to Photos) ----------
    @objc func shareData(_ call: CAPPluginCall) {
        guard let b64 = call.getString("data"), let data = Data(base64Encoded: b64) else { call.reject("bad data"); return }
        let raw = call.getString("name") ?? "umacut-file"
        let name = raw.replacingOccurrences(of: "/", with: "-")
        let url = FileManager.default.temporaryDirectory.appendingPathComponent(name)
        do { try data.write(to: url) } catch { call.reject("write failed"); return }
        DispatchQueue.main.async {
            let vc = UIActivityViewController(activityItems: [url], applicationActivities: nil)
            if let pop = vc.popoverPresentationController, let v = self.bridge?.viewController?.view {
                pop.sourceView = v
                pop.sourceRect = CGRect(x: v.bounds.midX, y: v.bounds.maxY - 40, width: 1, height: 1)
            }
            vc.completionWithItemsHandler = { _, ok, _, _ in call.resolve(["done": ok]) }
            self.bridge?.viewController?.present(vc, animated: true)
        }
    }
}

/// Newer, better captions on iOS 26+: Apple's SpeechAnalyzer reads a whole clip on the phone in one go.
/// Older phones (and anything that goes wrong here) use the older way in MainViewController.
@available(iOS 26.0, *)
enum UmaSpeech26 {
    static func usable() -> Bool { SpeechTranscriber.isAvailable }

    /// Words with their start time and length, in seconds.
    static func words(video: URL, lang: String) async throws -> [(String, Double, Double)] {
        guard let locale = await SpeechTranscriber.supportedLocale(equivalentTo: Locale(identifier: lang)) else {
            throw NSError(domain: "UmaSpeech", code: 1, userInfo: [NSLocalizedDescriptionKey: "language not supported"])
        }
        let transcriber = SpeechTranscriber(locale: locale, transcriptionOptions: [], reportingOptions: [], attributeOptions: [.audioTimeRange])
        if let request = try await AssetInventory.assetInstallationRequest(supporting: [transcriber]) {
            try await request.downloadAndInstall()
        }
        let audio = try await soundOnly(video)
        defer { try? FileManager.default.removeItem(at: audio) }
        let file = try AVAudioFile(forReading: audio)
        let analyzer = SpeechAnalyzer(modules: [transcriber])
        let collect = Task { () throws -> [(String, Double, Double)] in
            var out: [(String, Double, Double)] = []
            for try await result in transcriber.results {
                let text = result.text
                for run in text.runs {
                    guard let range = run[AttributeScopes.SpeechAttributes.TimeRangeAttribute.self] else { continue }
                    let word = String(text[run.range].characters).trimmingCharacters(in: .whitespacesAndNewlines)
                    if word.isEmpty { continue }
                    out.append((word, range.start.seconds, range.duration.seconds))
                }
            }
            return out
        }
        if let last = try await analyzer.analyzeSequence(from: file) {
            try await analyzer.finalizeAndFinish(through: last)
        } else {
            await analyzer.cancelAndFinishNow()
        }
        return try await collect.value
    }

    /// The clip's sound as an .m4a file (AVAudioFile can't read video files).
    private static func soundOnly(_ src: URL) async throws -> URL {
        let out = FileManager.default.temporaryDirectory.appendingPathComponent(UUID().uuidString + ".m4a")
        let asset = AVURLAsset(url: src)
        guard let ex = AVAssetExportSession(asset: asset, presetName: AVAssetExportPresetAppleM4A) else {
            throw NSError(domain: "UmaSpeech", code: 2, userInfo: [NSLocalizedDescriptionKey: "no audio"])
        }
        ex.outputURL = out
        ex.outputFileType = .m4a
        return try await withCheckedThrowingContinuation { cont in
            ex.exportAsynchronously {
                if ex.status == .completed { cont.resume(returning: out) }
                else { cont.resume(throwing: ex.error ?? NSError(domain: "UmaSpeech", code: 3, userInfo: [NSLocalizedDescriptionKey: "no audio"])) }
            }
        }
    }
}
