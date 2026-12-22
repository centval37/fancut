import UIKit
import Capacitor
import Photos
import AVFoundation
import CoreImage
import Speech
import PhotosUI
import UniformTypeIdentifiers

// Umacut's native add-ons, registered when the app starts:
// - saving pictures and videos to the Photos app
// - fast video export with Apple's own video engine (AVFoundation)
class MainViewController: CAPBridgeViewController {
    override open func capacitorDidLoad() {
        bridge?.registerPluginInstance(SaveMediaPlugin())
        bridge?.registerPluginInstance(UmaAIPlugin())
        // hides the app while the screen is recorded or mirrored, and blanks screenshots, unless the person has Umacut Pro
        NotificationCenter.default.addObserver(self, selector: #selector(captureChanged), name: UIScreen.capturedDidChangeNotification, object: nil)
        NotificationCenter.default.addObserver(self, selector: #selector(captureChanged), name: Notification.Name("UmaScreenGuard"), object: nil)
        DispatchQueue.main.asyncAfter(deadline: .now() + 1.0) { [weak self] in self?.captureChanged() }
    }

    private var recCover: UIView?
    private var shotShield: UITextField?

    /// Screenshots: iPhones have no official switch, so this uses the known secure text field trick.
    /// Without Pro, the app's window sits inside a password field's layer, so screenshots come out blank.
    /// With Pro, the field stops being secure and screenshots work. Test on a real iPhone (TestFlight) before release.
    private func shotGuard() {
        guard let window = self.view.window else { return }
        let allowed = UserDefaults.standard.bool(forKey: "umaRecOK")
        if shotShield == nil {
            if allowed { return }
            guard let parent = window.layer.superlayer else { return }
            let field = UITextField(frame: .zero)
            field.isSecureTextEntry = true
            field.isUserInteractionEnabled = false
            window.addSubview(field)
            parent.addSublayer(field.layer)
            let holder: CALayer?
            if #available(iOS 17.0, *) { holder = field.layer.sublayers?.last } else { holder = field.layer.sublayers?.first }
            guard let h = holder else { field.removeFromSuperview(); parent.addSublayer(window.layer); return }
            h.addSublayer(window.layer)
            shotShield = field
        }
        shotShield?.isSecureTextEntry = !allowed
    }

    @objc private func captureChanged() {
        DispatchQueue.main.async { [weak self] in
            guard let self = self else { return }
            self.shotGuard()
            let captured = self.view.window?.windowScene?.screen.isCaptured ?? false
            // the web side says when this person has Umacut Pro (UmaAI.screenGuard); kept between launches
            let allowed = UserDefaults.standard.bool(forKey: "umaRecOK")
            if captured && !allowed {
                if self.recCover != nil { return }
                let cover = UIView(frame: self.view.bounds)
                cover.autoresizingMask = [.flexibleWidth, .flexibleHeight]
                cover.backgroundColor = UIColor(red: 0.07, green: 0.07, blue: 0.06, alpha: 1)
                let label = UILabel()
                label.text = "Umacut is hidden while your screen is being recorded"
                label.textColor = .white
                label.font = .systemFont(ofSize: 17, weight: .semibold)
                label.numberOfLines = 0
                label.textAlignment = .center
                label.translatesAutoresizingMaskIntoConstraints = false
                cover.addSubview(label)
                NSLayoutConstraint.activate([
                    label.centerXAnchor.constraint(equalTo: cover.centerXAnchor),
                    label.centerYAnchor.constraint(equalTo: cover.centerYAnchor),
                    label.leadingAnchor.constraint(greaterThanOrEqualTo: cover.leadingAnchor, constant: 32),
                    label.trailingAnchor.constraint(lessThanOrEqualTo: cover.trailingAnchor, constant: -32)
                ])
                self.view.addSubview(cover)
                self.recCover = cover
            } else {
                self.recCover?.removeFromSuperview()
                self.recCover = nil
            }
        }
    }
}

@objc(SaveMediaPlugin)
public class SaveMediaPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "SaveMediaPlugin"
    public let jsName = "SaveMedia"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "begin", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "append", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "finish", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "exportVideo", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "exportProgress", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "cancelExport", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "transcribe", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "dualSupported", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "dualRecord", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "pickMedia", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "shareFile", returnType: CAPPluginReturnPromise)
    ]
    private var files: [String: URL] = [:]
    private var pickerDelegate: UmaPickerDelegate?

    // ---------- share a finished video to TikTok, Instagram, YouTube, Facebook… ----------
    @objc func shareFile(_ call: CAPPluginCall) {
        guard let path = call.getString("path"), FileManager.default.fileExists(atPath: path) else { call.reject("missing"); return }
        DispatchQueue.main.async {
            let vc = UIActivityViewController(activityItems: [URL(fileURLWithPath: path)], applicationActivities: nil)
            if let pop = vc.popoverPresentationController, let v = self.bridge?.viewController?.view {
                pop.sourceView = v; pop.sourceRect = CGRect(x: v.bounds.midX, y: v.bounds.maxY - 40, width: 1, height: 1)
            }
            vc.completionWithItemsHandler = { _, done, _, _ in call.resolve(["done": done]) }
            self.bridge?.viewController?.present(vc, animated: true)
        }
    }

    /// A clip is either a file handed over earlier ("id") or a file already on the phone ("path:/…").
    private func res(_ fid: String) -> URL? {
        if fid.hasPrefix("path:") {
            let u = URL(fileURLWithPath: String(fid.dropFirst(5)))
            return FileManager.default.fileExists(atPath: u.path) ? u : nil
        }
        return files[fid]
    }

    // ---------- native photo/video picker: the original file goes straight to the engine, nothing is copied through the web view ----------
    @objc func pickMedia(_ call: CAPPluginCall) {
        let kind = call.getString("kind") ?? "any"
        let limit = call.getInt("limit") ?? 0
        DispatchQueue.main.async {
            var cfg = PHPickerConfiguration(photoLibrary: PHPhotoLibrary.shared())
            cfg.filter = kind == "video" ? .videos : kind == "image" ? .images : .any(of: [.videos, .images])
            cfg.selectionLimit = limit
            cfg.preferredAssetRepresentationMode = .current
            if #available(iOS 15, *) { cfg.selection = .ordered }
            let d = UmaPickerDelegate(call: call) { [weak self] in self?.pickerDelegate = nil }
            self.pickerDelegate = d
            let pk = PHPickerViewController(configuration: cfg)
            pk.delegate = d
            self.bridge?.viewController?.present(pk, animated: true)
        }
    }
    private var session: AVAssetExportSession?
    private var engine: UmaWriter?
    private var speechTask: SFSpeechRecognitionTask?

    // ---------- dual camera: back and front at once ----------
    @objc func dualSupported(_ call: CAPPluginCall) {
        call.resolve(["ok": AVCaptureMultiCamSession.isMultiCamSupported])
    }

    @objc func dualRecord(_ call: CAPPluginCall) {
        AVCaptureDevice.requestAccess(for: .video) { okV in
            AVCaptureDevice.requestAccess(for: .audio) { _ in
                guard okV else { call.reject("denied"); return }
                DispatchQueue.main.async {
                    let vc = DualCamController()
                    vc.modalPresentationStyle = .fullScreen
                    vc.onDone = { url, err in
                        if let url = url { call.resolve(["path": url.path]) }
                        else { call.reject(err ?? "failed") }
                    }
                    self.bridge?.viewController?.present(vc, animated: true)
                }
            }
        }
    }

    // ---------- auto captions: turn speech in a clip into timed words ----------
    @objc func transcribe(_ call: CAPPluginCall) {
        guard let id = call.getString("id"), let src = res(id) else { call.reject("no file"); return }
        let lang = call.getString("lang") ?? Locale.current.identifier
        // iOS 26+: Apple's newer speech engine reads the whole clip on the phone. If it can't, the older way below runs.
        if #available(iOS 26.0, *), UmaSpeech26.usable() {
            Task {
                if let found = try? await UmaSpeech26.words(video: src, lang: lang), !found.isEmpty {
                    let words: [JSValue] = found.map { ["s": $0.0, "t": $0.1, "d": $0.2] as JSObject }
                    call.resolve(["words": words, "text": found.map { $0.0 }.joined(separator: " ")])
                } else {
                    self.transcribeOld(call, src: src, lang: lang)
                }
            }
            return
        }
        transcribeOld(call, src: src, lang: lang)
    }

    private func transcribeOld(_ call: CAPPluginCall, src: URL, lang: String) {
        SFSpeechRecognizer.requestAuthorization { status in
            guard status == .authorized else { call.reject("denied"); return }
            var rec = SFSpeechRecognizer(locale: Locale(identifier: lang))
            if rec == nil || rec?.isAvailable == false { rec = SFSpeechRecognizer(locale: Locale(identifier: "en-US")) }
            guard let rec = rec, rec.isAvailable else { call.reject("unavailable"); return }
            let asset = AVURLAsset(url: src)
            let total = asset.duration.seconds
            guard total.isFinite, total > 0, !asset.tracks(withMediaType: .audio).isEmpty else {
                call.resolve(["words": [JSValue](), "text": ""]); return
            }
            // Apple listens to about a minute at a time, so long videos are split into 50-second pieces.
            let piece = 50.0
            var starts: [Double] = []
            var t0 = 0.0
            while t0 < total { starts.append(t0); t0 += piece }
            var words: [JSValue] = []
            var text = ""
            var failures = 0
            var lastError = "failed"
            func next(_ i: Int) {
                if i >= starts.count {
                    if words.isEmpty && failures > 0 && failures == starts.count { call.reject(lastError) }
                    else { call.resolve(["words": words, "text": text]) }
                    return
                }
                let st = starts[i], len = min(piece, total - st)
                self.recognize(asset: asset, from: st, length: len, rec: rec, onDevice: rec.supportsOnDeviceRecognition) { segs, err in
                    if let segs = segs {
                        for s in segs { words.append(["s": s.0, "t": s.1 + st, "d": s.2] as JSObject) }
                        if !segs.isEmpty { text += (text.isEmpty ? "" : " ") + segs.map { $0.0 }.joined(separator: " ") }
                    } else { failures += 1; lastError = err ?? "failed" }
                    next(i + 1)
                }
            }
            next(0)
        }
    }

    /// Cuts out one piece of sound and turns it into words with their times. Tries on the phone first, then Apple's service.
    private func recognize(asset: AVAsset, from: Double, length: Double, rec: SFSpeechRecognizer, onDevice: Bool,
                           done: @escaping ([(String, Double, Double)]?, String?) -> Void) {
        let out = FileManager.default.temporaryDirectory.appendingPathComponent(UUID().uuidString + ".m4a")
        guard let ex = AVAssetExportSession(asset: asset, presetName: AVAssetExportPresetAppleM4A) else { done(nil, "no audio"); return }
        ex.outputURL = out
        ex.outputFileType = .m4a
        ex.timeRange = CMTimeRange(start: CMTime(seconds: from, preferredTimescale: 600), duration: CMTime(seconds: length, preferredTimescale: 600))
        ex.exportAsynchronously {
            guard ex.status == .completed else { done(nil, ex.error?.localizedDescription ?? "no audio"); return }
            func run(_ local: Bool) {
                let req = SFSpeechURLRecognitionRequest(url: out)
                req.shouldReportPartialResults = false
                req.requiresOnDeviceRecognition = local
                if #available(iOS 16, *) { req.addsPunctuation = true }
                var finished = false
                self.speechTask = rec.recognitionTask(with: req) { res, err in
                    if finished { return }
                    if let res = res, res.isFinal {
                        finished = true
                        try? FileManager.default.removeItem(at: out)
                        done(res.bestTranscription.segments.map { ($0.substring, $0.timestamp, $0.duration) }, nil)
                    } else if let err = err {
                        finished = true
                        let ns = err as NSError
                        if ns.code == 1110 { try? FileManager.default.removeItem(at: out); done([], nil); return }   // no speech in this piece
                        if local { run(false); return }                                                             // phone model missing: use Apple's service
                        try? FileManager.default.removeItem(at: out)
                        done(nil, err.localizedDescription)
                    }
                }
            }
            run(onDevice)
        }
    }

    // ---------- receiving a file from the web side, in pieces ----------
    @objc func begin(_ call: CAPPluginCall) {
        let ext = call.getString("ext") ?? "mp4"
        let id = UUID().uuidString
        let url = FileManager.default.temporaryDirectory.appendingPathComponent(id + "." + ext)
        FileManager.default.createFile(atPath: url.path, contents: nil)
        files[id] = url
        call.resolve(["id": id])
    }

    @objc func append(_ call: CAPPluginCall) {
        guard let id = call.getString("id"), let url = files[id],
              let b64 = call.getString("data"), let data = Data(base64Encoded: b64) else {
            call.reject("bad chunk"); return
        }
        do {
            let h = try FileHandle(forWritingTo: url)
            h.seekToEndOfFile()
            h.write(data)
            h.closeFile()
            call.resolve()
        } catch {
            call.reject("write failed")
        }
    }

    // ---------- saving to Photos ----------
    @objc func finish(_ call: CAPPluginCall) {
        guard let id = call.getString("id"), let url = files[id] else { call.reject("no file"); return }
        files[id] = nil
        let isVideo = (call.getString("kind") ?? "photo") == "video"
        saveToPhotos(url, isVideo: isVideo) { ok, err in
            if ok { call.resolve() } else { call.reject(err ?? "failed") }
        }
    }

    private func saveToPhotos(_ url: URL, isVideo: Bool, keep: Bool = false, done: @escaping (Bool, String?) -> Void) {
        PHPhotoLibrary.requestAuthorization(for: .addOnly) { status in
            guard status == .authorized || status == .limited else {
                try? FileManager.default.removeItem(at: url)
                done(false, "denied"); return
            }
            PHPhotoLibrary.shared().performChanges({
                if isVideo {
                    _ = PHAssetChangeRequest.creationRequestForAssetFromVideo(atFileURL: url)
                } else {
                    _ = PHAssetChangeRequest.creationRequestForAssetFromImage(atFileURL: url)
                }
            }) { ok, err in
                if !keep { try? FileManager.default.removeItem(at: url) }
                done(ok, err?.localizedDescription)
            }
        }
    }

    // ---------- fast export ----------
    private func num(_ o: JSObject, _ k: String, _ d: Double) -> Double {
        if let n = o[k] as? NSNumber { return n.doubleValue }
        if let n = o[k] as? Double { return n }
        if let n = o[k] as? Int { return Double(n) }
        return d
    }
    private func str(_ o: JSObject, _ k: String, _ d: String) -> String { (o[k] as? String) ?? d }
    private func bool(_ o: JSObject, _ k: String) -> Bool { (o[k] as? Bool) ?? ((o[k] as? NSNumber)?.boolValue ?? false) }
    private func ops(_ v: JSValue?) -> ([String], [Double]) {
        var n: [String] = [], x: [Double] = []
        for a in (v as? JSArray ?? []) {
            guard let arr = a as? JSArray, arr.count > 1, let name = arr[0] as? String else { continue }
            if let d = arr[1] as? NSNumber { n.append(name); x.append(d.doubleValue) }
            else if let d = arr[1] as? Double { n.append(name); x.append(d) }
            else if let d = arr[1] as? Int { n.append(name); x.append(Double(d)) }
        }
        return (n, x)
    }

    private func secs(_ s: Double) -> CMTime { CMTime(seconds: max(0, s), preferredTimescale: 600) }

    private func addVolume(_ p: AVMutableAudioMixInputParameters, vol: Double, start: CMTime, dur: CMTime, fi: Double, fo: Double) {
        let v = Float(vol)
        if fi > 0 {
            p.setVolumeRamp(fromStartVolume: 0, toEndVolume: v, timeRange: CMTimeRange(start: start, duration: secs(min(fi, dur.seconds))))
        } else {
            p.setVolume(v, at: start)
        }
        if fo > 0 && dur.seconds > fo {
            p.setVolumeRamp(fromStartVolume: v, toEndVolume: 0, timeRange: CMTimeRange(start: CMTimeAdd(start, secs(dur.seconds - fo)), duration: secs(fo)))
        }
    }

    @objc func exportVideo(_ call: CAPPluginCall) {
        let w = Int(call.getDouble("w") ?? 1080) / 2 * 2
        let h = Int(call.getDouble("h") ?? 1920) / 2 * 2
        let fps = max(24, min(60, Int(call.getDouble("fps") ?? 30)))
        let muteMain = call.getBool("muteMain") ?? false
        let bps = Int(call.getDouble("bps") ?? 0)
        let clips = (call.getArray("clips") ?? []).compactMap { $0 as? JSObject }
        let audios = (call.getArray("audio") ?? []).compactMap { $0 as? JSObject }
        let ovs = (call.getArray("overlays") ?? []).compactMap { $0 as? JSObject }
        let layers = (call.getArray("layers") ?? []).compactMap { $0 as? JSObject }
        let bgArr = (call.getArray("bg") ?? []).compactMap { ($0 as? NSNumber)?.doubleValue ?? ($0 as? Double) }
        if clips.isEmpty { call.reject("no clips"); return }

        let bg = bgArr.count == 3 ? CIColor(red: CGFloat(bgArr[0]), green: CGFloat(bgArr[1]), blue: CGFloat(bgArr[2]), alpha: 1) : CIColor.black
        let shared = UmaShared(w: CGFloat(w), h: CGFloat(h), bg: bg)
        for l in layers {
            if let fid = l["file"] as? String, let url = res(fid) {
                var ly = UmaLayer(t0: num(l, "t0", 0), t1: num(l, "t1", 0), url: url)
                ly.anim = str(l, "anim", "none")
                ly.start = num(l, "s", 0); ly.dur = num(l, "d", 0); ly.fi = num(l, "fi", 0); ly.fo = num(l, "fo", 0)
                ly.cx = num(l, "cx", 0); ly.cy = num(l, "cy", 0)
                shared.layers.append(ly)
            }
        }

        let comp = AVMutableComposition()
        guard let vTrack = comp.addMutableTrack(withMediaType: .video, preferredTrackID: kCMPersistentTrackID_Invalid) else {
            call.reject("no video track"); return
        }
        let mainAudio: AVMutableCompositionTrack? = muteMain ? nil : comp.addMutableTrack(withMediaType: .audio, preferredTrackID: kCMPersistentTrackID_Invalid)
        var mainParams: AVMutableAudioMixInputParameters? = nil
        if let ma = mainAudio {
            mainParams = AVMutableAudioMixInputParameters(track: ma)
            mainParams?.audioTimePitchAlgorithm = .spectral
        }
        var plans: [(CMTimeRange, UmaClip)] = []
        var cursor = CMTime.zero

        do {
            for c in clips {
                guard let fid = c["file"] as? String, let url = res(fid) else { call.reject("missing clip"); return }
                var clip = UmaClip()
                let speed = max(0.1, num(c, "speed", 1))
                var outDur: CMTime
                if str(c, "kind", "video") == "image" {
                    guard let im = CIImage(contentsOf: url, options: [.applyOrientationProperty: true]) else { call.reject("bad image"); return }
                    clip.isImage = true
                    clip.image = im
                    outDur = secs(num(c, "dur", 3))
                    vTrack.insertEmptyTimeRange(CMTimeRange(start: cursor, duration: outDur))
                    mainAudio?.insertEmptyTimeRange(CMTimeRange(start: cursor, duration: outDur))
                } else {
                    let asset = AVURLAsset(url: url)
                    guard let sv = asset.tracks(withMediaType: .video).first else { call.reject("no video in clip"); return }
                    let inT = secs(num(c, "in", 0))
                    var srcDur = secs(num(c, "dur", 1) * speed)
                    let avail = CMTimeSubtract(asset.duration, inT)
                    if CMTimeCompare(srcDur, avail) > 0 { srcDur = avail }
                    if srcDur.seconds <= 0.01 { continue }
                    let range = CMTimeRange(start: inT, duration: srcDur)
                    try vTrack.insertTimeRange(range, of: sv, at: cursor)
                    if let ma = mainAudio {
                        if let sa = asset.tracks(withMediaType: .audio).first {
                            try ma.insertTimeRange(range, of: sa, at: cursor)
                        } else {
                            ma.insertEmptyTimeRange(CMTimeRange(start: cursor, duration: srcDur))
                        }
                    }
                    outDur = secs(srcDur.seconds / speed)
                    if abs(speed - 1) > 0.001 {
                        let r = CMTimeRange(start: cursor, duration: srcDur)
                        vTrack.scaleTimeRange(r, toDuration: outDur)
                        mainAudio?.scaleTimeRange(r, toDuration: outDur)
                    }
                    clip.orient = UmaInstruction.orientation(sv.preferredTransform)
                    if let mp = mainParams {
                        addVolume(mp, vol: num(c, "vol", 1), start: cursor, dur: outDur, fi: num(c, "fi", 0), fo: num(c, "fo", 0))
                    }
                }
                let o1 = ops(c["ops"])
                clip.names = o1.0
                clip.vals = o1.1
                let o2 = ops(c["bops"])
                clip.bnames = o2.0
                clip.bvals = o2.1
                clip.lookAmt = num(c, "lookAmt", 1)
                clip.start = cursor.seconds
                clip.dur = outDur.seconds
                clip.fit = str(c, "fit", "fill")
                clip.zm = num(c, "zm", 1)
                if let a = c["cr"] as? [Any] { let v = a.compactMap { ($0 as? NSNumber)?.doubleValue }; if v.count == 4 { clip.cr = v } }
                clip.px = num(c, "px", 0)
                clip.py = num(c, "py", 0)
                clip.rot = num(c, "rot", 0)
                clip.flip = bool(c, "flip")
                clip.op = num(c, "op", 1)
                clip.fi = num(c, "fi", 0)
                clip.fo = num(c, "fo", 0)
                clip.tr = str(c, "tr", "none")
                clip.trd = num(c, "trd", 0.55)
                clip.to = str(c, "to", "none")
                clip.tod = num(c, "tod", 0.55)
                let fx = (c["fx"] as? JSArray ?? []).compactMap { $0 as? String }
                clip.fx = Set(fx)
                clip.wm = num(c, "wm", 0)
                clip.fd = num(c, "fd", 0)
                clip.vg = num(c, "vg", 0)
                clip.gr = num(c, "gr", 0)
                if let mid = c["mask"] as? String, let murl = res(mid) {
                    clip.mask = CIImage(contentsOf: murl)
                }
                plans.append((CMTimeRange(start: cursor, duration: outDur), clip))
                cursor = CMTimeAdd(cursor, outDur)
            }
        } catch {
            call.reject("could not read a clip"); return
        }
        if cursor.seconds <= 0 { call.reject("empty"); return }

        var mix: [AVMutableAudioMixInputParameters] = []
        if let mp = mainParams { mix.append(mp) }

        // video overlays (picture in picture)
        for o in ovs {
            guard let fid = o["file"] as? String, let url = res(fid) else { continue }
            let asset = AVURLAsset(url: url)
            guard let sv = asset.tracks(withMediaType: .video).first,
                  let t = comp.addMutableTrack(withMediaType: .video, preferredTrackID: kCMPersistentTrackID_Invalid) else { continue }
            let speed = max(0.1, num(o, "speed", 1))
            let start = num(o, "start", 0)
            if start >= cursor.seconds { continue }
            let outD = min(num(o, "dur", 1), cursor.seconds - start)
            var srcD = secs(outD * speed)
            let inT = secs(num(o, "in", 0))
            let avail = CMTimeSubtract(asset.duration, inT)
            if CMTimeCompare(srcD, avail) > 0 { srcD = avail }
            if srcD.seconds <= 0.01 { continue }
            let at = secs(start)
            do { try t.insertTimeRange(CMTimeRange(start: inT, duration: srcD), of: sv, at: at) } catch { continue }
            let realOut = secs(srcD.seconds / speed)
            if abs(speed - 1) > 0.001 { t.scaleTimeRange(CMTimeRange(start: at, duration: srcD), toDuration: realOut) }
            shared.ovs.append(UmaOv(trackID: t.trackID, orient: UmaInstruction.orientation(sv.preferredTransform),
                                    x: num(o, "x", 0.5), y: num(o, "y", 0.5), scale: num(o, "scale", 0.5), op: num(o, "op", 1),
                                    start: start, dur: realOut.seconds, fi: num(o, "fi", 0), fo: num(o, "fo", 0)))
            if let sa = asset.tracks(withMediaType: .audio).first, num(o, "vol", 1) > 0,
               let at2 = comp.addMutableTrack(withMediaType: .audio, preferredTrackID: kCMPersistentTrackID_Invalid) {
                if (try? at2.insertTimeRange(CMTimeRange(start: inT, duration: srcD), of: sa, at: at)) != nil {
                    if abs(speed - 1) > 0.001 { at2.scaleTimeRange(CMTimeRange(start: at, duration: srcD), toDuration: realOut) }
                    let p = AVMutableAudioMixInputParameters(track: at2)
                    p.audioTimePitchAlgorithm = .spectral
                    addVolume(p, vol: num(o, "vol", 1), start: at, dur: realOut, fi: num(o, "fi", 0), fo: num(o, "fo", 0))
                    mix.append(p)
                }
            }
        }

        // music, voiceover and sound effects
        for a in audios {
            guard let fid = a["file"] as? String, let url = res(fid) else { continue }
            let asset = AVURLAsset(url: url)
            guard let sa = asset.tracks(withMediaType: .audio).first,
                  let t = comp.addMutableTrack(withMediaType: .audio, preferredTrackID: kCMPersistentTrackID_Invalid) else { continue }
            let speed = max(0.1, num(a, "speed", 1))
            let start = num(a, "start", 0)
            if start >= cursor.seconds { continue }
            let outD = min(num(a, "dur", 1), cursor.seconds - start)
            var srcD = secs(outD * speed)
            let inT = secs(num(a, "in", 0))
            let avail = CMTimeSubtract(asset.duration, inT)
            if CMTimeCompare(srcD, avail) > 0 { srcD = avail }
            if srcD.seconds <= 0.01 { continue }
            let at = secs(start)
            do { try t.insertTimeRange(CMTimeRange(start: inT, duration: srcD), of: sa, at: at) } catch { continue }
            let realOut = secs(srcD.seconds / speed)
            if abs(speed - 1) > 0.001 { t.scaleTimeRange(CMTimeRange(start: at, duration: srcD), toDuration: realOut) }
            let p = AVMutableAudioMixInputParameters(track: t)
            p.audioTimePitchAlgorithm = .spectral
            addVolume(p, vol: num(a, "vol", 1), start: at, dur: realOut, fi: num(a, "fi", 0), fo: num(a, "fo", 0))
            mix.append(p)
        }

        let ovIDs = shared.ovs.map { NSNumber(value: $0.trackID) as NSValue }
        let instructions: [AVVideoCompositionInstructionProtocol] = plans.map { item in
            let range = item.0
            let clip = item.1
            let ids: [NSValue] = (clip.isImage ? [] : [NSNumber(value: vTrack.trackID) as NSValue]) + ovIDs
            return UmaInstruction(range: range, trackID: clip.isImage ? kCMPersistentTrackID_Invalid : vTrack.trackID,
                                  required: ids, clip: clip, shared: shared)
        }

        let vc = AVMutableVideoComposition()
        vc.customVideoCompositorClass = UmaCompositor.self
        vc.renderSize = CGSize(width: w, height: h)
        vc.frameDuration = CMTime(value: 1, timescale: CMTimeScale(fps))
        vc.instructions = instructions

        let am = AVMutableAudioMix()
        am.inputParameters = mix
        let out = FileManager.default.temporaryDirectory.appendingPathComponent("umacut-" + UUID().uuidString + ".mp4")
        let layerURLs = shared.layers.map { $0.url }
        let finish: (Bool, String?) -> Void = { [weak self] ok, err in
            self?.engine = nil
            self?.session = nil
            DispatchQueue.main.async { UIApplication.shared.isIdleTimerDisabled = false }
            for u in layerURLs { try? FileManager.default.removeItem(at: u) }
            if !ok { try? FileManager.default.removeItem(at: out); call.reject(err ?? "export failed"); return }
            self?.saveToPhotos(out, isVideo: true, keep: true) { ok2, err2 in
                // the file is kept a little longer so it can be shared straight away
                if ok2 { call.resolve(["saved": true, "path": out.path]) } else { call.reject(err2 ?? "save failed") }
            }
        }

        // Main engine: decode → our compositor → hardware H.264 encoder, at exactly the editor's size.
        let eng = UmaWriter(asset: comp, vc: vc, mix: am, out: out, w: w, h: h, fps: fps, duration: cursor.seconds, bps: bps)
        DispatchQueue.main.async { UIApplication.shared.isIdleTimerDisabled = true }
        engine = eng
        eng.run { [weak self] ok, err, cancelled in
            if ok { finish(true, nil); return }
            if cancelled { finish(false, "cancelled"); return }
            // Backup engine if the main one could not start on this phone.
            DispatchQueue.main.async {
                guard let self = self else { return }
                self.engine = nil
                try? FileManager.default.removeItem(at: out)
                guard let ex = AVAssetExportSession(asset: comp, presetName: AVAssetExportPresetHighestQuality) else {
                    finish(false, err ?? "export not available"); return
                }
                ex.outputURL = out
                ex.outputFileType = .mp4
                ex.videoComposition = vc
                ex.audioMix = am
                self.session = ex
                ex.exportAsynchronously {
                    switch ex.status {
                    case .completed: finish(true, nil)
                    case .cancelled: finish(false, "cancelled")
                    default: finish(false, ex.error?.localizedDescription ?? "export failed")
                    }
                }
            }
        }
    }

    @objc func exportProgress(_ call: CAPPluginCall) {
        if let e = engine { call.resolve(["p": e.progress]); return }
        call.resolve(["p": Double(session?.progress ?? 1)])
    }

    @objc func cancelExport(_ call: CAPPluginCall) {
        engine?.cancel()
        session?.cancelExport()
        call.resolve()
    }
}

/// Reads the edited timeline frame by frame and writes it straight into an MP4 with the phone's video chip.
/// Faster than the stock export: exact output size, no upscaling, fixed bitrate, video and audio written in parallel.
final class UmaWriter {
    private let asset: AVAsset
    private let vc: AVVideoComposition
    private let mix: AVAudioMix
    private let out: URL
    private let w: Int, h: Int, fps: Int
    private let duration: Double
    private let bps: Int
    private var reader: AVAssetReader?
    private var writer: AVAssetWriter?
    private let lock = NSLock()
    private var _progress = 0.0
    private var _cancelled = false
    var progress: Double { lock.lock(); defer { lock.unlock() }; return _progress }
    private var cancelled: Bool { lock.lock(); defer { lock.unlock() }; return _cancelled }

    init(asset: AVAsset, vc: AVVideoComposition, mix: AVAudioMix, out: URL, w: Int, h: Int, fps: Int, duration: Double, bps: Int) {
        self.bps = bps; self.asset = asset; self.vc = vc; self.mix = mix; self.out = out
        self.w = w; self.h = h; self.fps = fps; self.duration = max(0.01, duration)
    }

    func cancel() {
        // only stop reading here: the writing loops see the flag and finish, then the writer is cancelled once.
        // Cancelling the writer from here could leave a loop waiting forever, so the app never heard back.
        lock.lock(); _cancelled = true; lock.unlock()
        reader?.cancelReading()
    }

    /// done(ok, error, cancelled)
    func run(_ done: @escaping (Bool, String?, Bool) -> Void) {
        DispatchQueue.global(qos: .userInitiated).async { self.start(done) }
    }

    private func start(_ done: @escaping (Bool, String?, Bool) -> Void) {
        do {
            let reader = try AVAssetReader(asset: asset)
            let writer = try AVAssetWriter(outputURL: out, fileType: .mp4)
            self.reader = reader; self.writer = writer

            let vTracks = asset.tracks(withMediaType: .video)
            let vOut = AVAssetReaderVideoCompositionOutput(videoTracks: vTracks,
                videoSettings: [kCVPixelBufferPixelFormatTypeKey as String: kCVPixelFormatType_32BGRA])
            vOut.videoComposition = vc
            vOut.alwaysCopiesSampleData = false
            guard reader.canAdd(vOut) else { done(false, "reader video", false); return }
            reader.add(vOut)

            // only audio tracks that really contain sound
            let aTracks = asset.tracks(withMediaType: .audio).filter { t in t.segments.contains { !$0.isEmpty } }
            var aOut: AVAssetReaderAudioMixOutput? = nil
            if !aTracks.isEmpty {
                let o = AVAssetReaderAudioMixOutput(audioTracks: aTracks, audioSettings: [
                    AVFormatIDKey: kAudioFormatLinearPCM, AVSampleRateKey: 44100, AVNumberOfChannelsKey: 2,
                    AVLinearPCMBitDepthKey: 16, AVLinearPCMIsFloatKey: false, AVLinearPCMIsBigEndianKey: false,
                    AVLinearPCMIsNonInterleaved: false])
                o.audioMix = mix
                o.alwaysCopiesSampleData = false
                if reader.canAdd(o) { reader.add(o); aOut = o }
            }

            // ~0.17 bits per pixel: crisp 1080p (about 10 Mbps at 30 fps), similar to what social apps upload
            let bitrate = max(2_000_000, min(40_000_000, bps > 0 ? bps : Int(Double(w * h * fps) * 0.17)))
            let vIn = AVAssetWriterInput(mediaType: .video, outputSettings: [
                AVVideoCodecKey: AVVideoCodecType.h264,
                AVVideoWidthKey: w, AVVideoHeightKey: h,
                AVVideoCompressionPropertiesKey: [
                    AVVideoAverageBitRateKey: bitrate,
                    AVVideoProfileLevelKey: AVVideoProfileLevelH264HighAutoLevel,
                    AVVideoMaxKeyFrameIntervalKey: fps * 2,
                    AVVideoAllowFrameReorderingKey: true,
                    AVVideoExpectedSourceFrameRateKey: fps
                ] as [String: Any]
            ])
            vIn.expectsMediaDataInRealTime = false
            guard writer.canAdd(vIn) else { done(false, "writer video", false); return }
            writer.add(vIn)
            var aIn: AVAssetWriterInput? = nil
            if aOut != nil {
                let i = AVAssetWriterInput(mediaType: .audio, outputSettings: [
                    AVFormatIDKey: kAudioFormatMPEG4AAC, AVSampleRateKey: 44100, AVNumberOfChannelsKey: 2, AVEncoderBitRateKey: 192_000])
                i.expectsMediaDataInRealTime = false
                if writer.canAdd(i) { writer.add(i); aIn = i }
            }

            guard reader.startReading() else { done(false, reader.error?.localizedDescription ?? "read failed", cancelled); return }
            guard writer.startWriting() else { reader.cancelReading(); done(false, writer.error?.localizedDescription ?? "write failed", cancelled); return }
            writer.startSession(atSourceTime: .zero)

            let group = DispatchGroup()
            var wroteVideo = 0
            group.enter()
            let vq = DispatchQueue(label: "uma.video")
            var vDone = false
            vIn.requestMediaDataWhenReady(on: vq) {
                while vIn.isReadyForMoreMediaData && !vDone {
                    if self.cancelled || reader.status != .reading {
                        vDone = true; vIn.markAsFinished(); group.leave(); return
                    }
                    if let sb = vOut.copyNextSampleBuffer() {
                        let t = CMSampleBufferGetPresentationTimeStamp(sb).seconds
                        if !vIn.append(sb) { vDone = true; vIn.markAsFinished(); group.leave(); return }
                        wroteVideo += 1
                        self.lock.lock(); self._progress = min(0.99, t / self.duration); self.lock.unlock()
                    } else {
                        vDone = true; vIn.markAsFinished(); group.leave(); return
                    }
                }
            }
            if let aIn = aIn, let aOut = aOut {
                group.enter()
                let aq = DispatchQueue(label: "uma.audio")
                var aDone = false
                aIn.requestMediaDataWhenReady(on: aq) {
                    while aIn.isReadyForMoreMediaData && !aDone {
                        if self.cancelled || reader.status != .reading {
                            aDone = true; aIn.markAsFinished(); group.leave(); return
                        }
                        if let sb = aOut.copyNextSampleBuffer() {
                            if !aIn.append(sb) { aDone = true; aIn.markAsFinished(); group.leave(); return }
                        } else {
                            aDone = true; aIn.markAsFinished(); group.leave(); return
                        }
                    }
                }
            }
            group.notify(queue: .global(qos: .userInitiated)) {
                if self.cancelled { writer.cancelWriting(); done(false, "cancelled", true); return }
                if reader.status == .failed || wroteVideo == 0 {
                    writer.cancelWriting()
                    done(false, reader.error?.localizedDescription ?? "no frames", false); return
                }
                writer.finishWriting {
                    if writer.status == .completed {
                        self.lock.lock(); self._progress = 1; self.lock.unlock()
                        done(true, nil, false)
                    } else {
                        done(false, writer.error?.localizedDescription ?? "write failed", self.cancelled)
                    }
                }
            }
        } catch {
            done(false, error.localizedDescription, cancelled)
        }
    }
}

// Settings for one main clip, copied from the editor.
struct UmaClip {
    var isImage = false
    var image: CIImage? = nil
    var orient: CGImagePropertyOrientation = .up
    var start = 0.0, dur = 1.0
    var names: [String] = [], vals: [Double] = []
    var bnames: [String] = [], bvals: [Double] = []
    var lookAmt = 1.0
    var fit = "fill"
    var zm = 1.0, px = 0.0, py = 0.0, rot = 0.0, op = 1.0, fi = 0.0, fo = 0.0
    var flip = false
    var cr: [Double] = [0, 0, 0, 0]   // crop: left, top, right, bottom (share of the picture)
    var tr = "none", trd = 0.55, to = "none", tod = 0.55
    var fx: Set<String> = []
    var wm = 0.0, fd = 0.0, vg = 0.0, gr = 0.0
    var mask: CIImage? = nil
}

struct UmaOv {
    let trackID: CMPersistentTrackID
    let orient: CGImagePropertyOrientation
    let x, y, scale, op, start, dur, fi, fo: Double
}

struct UmaLayer {
    let t0: Double
    let t1: Double
    let url: URL
    // movement done by the engine (so text is drawn once, not 30 times a second)
    var anim = "none"
    var start = 0.0, dur = 0.0, fi = 0.0, fo = 0.0, cx = 0.0, cy = 0.0
}

// Things every frame needs: size, background colour, video overlays, and the text/sticker layers.
final class UmaShared {
    let w: CGFloat
    let h: CGFloat
    let bg: CIColor
    var layers: [UmaLayer] = []
    var ovs: [UmaOv] = []
    private var cache: [URL: CIImage] = [:]
    private let lock = NSLock()
    init(w: CGFloat, h: CGFloat, bg: CIColor) { self.w = w; self.h = h; self.bg = bg }
    private func image(_ u: URL) -> CIImage? {
        lock.lock(); defer { lock.unlock() }
        if let c = cache[u] { return c }
        let img = CIImage(contentsOf: u)
        if let img = img { cache[u] = img }
        return img
    }
    private static func clamp(_ v: Double) -> Double { min(1, max(0, v)) }
    /// All text/sticker layers showing at time t, already moved, scaled and faded.
    func layers(at t: Double) -> [CIImage] {
        var out: [CIImage] = []
        for l in layers where t >= l.t0 && t < l.t1 {
            guard var img = image(l.url) else { continue }
            if l.anim == "none" && l.fi <= 0 && l.fo <= 0 { out.append(img); continue }
            let a0 = t - l.start, r0 = l.start + l.dur - t
            var alpha = 1.0, sc = 1.0, dy = 0.0
            switch l.anim {
            case "pop":
                let k = Self.clamp(a0 / 0.3), c = 1.7
                sc = 0.55 + 0.45 * (1 + (c + 1) * pow(k - 1, 3) + c * pow(k - 1, 2))
                alpha = Self.clamp(a0 / 0.08)
            case "fade": alpha = Self.clamp(min(a0, r0) / 0.35)
            case "slide":
                let k = Self.clamp(a0 / 0.32)
                dy = (1 - (1 - pow(1 - k, 3))) * Double(h) * 0.05
                alpha = k
            default: break
            }
            var f = 1.0
            if l.fi > 0 { f = min(f, a0 / l.fi) }
            if l.fo > 0 { f = min(f, r0 / l.fo) }
            alpha *= Self.clamp(f)
            if alpha <= 0.001 { continue }
            let px = CGFloat(l.cx), py = h - CGFloat(l.cy)
            if abs(sc - 1) > 0.0005 || dy != 0 {
                let m = CGAffineTransform(translationX: -px, y: -py)
                    .concatenating(CGAffineTransform(scaleX: CGFloat(sc), y: CGFloat(sc)))
                    .concatenating(CGAffineTransform(translationX: px, y: py - CGFloat(dy)))
                img = img.transformed(by: m)
            }
            if alpha < 0.999 {
                img = img.applyingFilter("CIColorMatrix", parameters: ["inputAVector": CIVector(x: 0, y: 0, z: 0, w: CGFloat(alpha))])
            }
            out.append(img)
        }
        return out
    }
}

final class UmaInstruction: NSObject, AVVideoCompositionInstructionProtocol {
    let timeRange: CMTimeRange
    let enablePostProcessing: Bool = false
    let containsTweening: Bool = true
    let requiredSourceTrackIDs: [NSValue]?
    let passthroughTrackID: CMPersistentTrackID = kCMPersistentTrackID_Invalid
    let trackID: CMPersistentTrackID
    let clip: UmaClip
    let shared: UmaShared

    init(range: CMTimeRange, trackID: CMPersistentTrackID, required: [NSValue], clip: UmaClip, shared: UmaShared) {
        self.timeRange = range
        self.trackID = trackID
        self.requiredSourceTrackIDs = required
        self.clip = clip
        self.shared = shared
        super.init()
    }

    static func orientation(_ t: CGAffineTransform) -> CGImagePropertyOrientation {
        if t.a == 0 && t.b == 1 && t.c == -1 && t.d == 0 { return .right }
        if t.a == 0 && t.b == -1 && t.c == 1 && t.d == 0 { return .left }
        if t.a == -1 && t.b == 0 && t.c == 0 && t.d == -1 { return .down }
        return .up
    }
}

// Draws every frame the same way the editor preview does, on the graphics chip.
final class UmaCompositor: NSObject, AVVideoCompositing {
    var sourcePixelBufferAttributes: [String: any Sendable]? {
        [kCVPixelBufferPixelFormatTypeKey as String: kCVPixelFormatType_32BGRA]
    }
    var requiredPixelBufferAttributesForRenderContext: [String: any Sendable] {
        [kCVPixelBufferPixelFormatTypeKey as String: kCVPixelFormatType_32BGRA]
    }
    private let ctx = CIContext(options: [.workingColorSpace: CGColorSpace(name: CGColorSpace.sRGB)!, .cacheIntermediates: false])

    func renderContextChanged(_ newRenderContext: AVVideoCompositionRenderContext) {}
    func cancelAllPendingVideoCompositionRequests() {}

    private static func clamp(_ v: Double) -> Double { min(1, max(0, v)) }
    private static func easeOut(_ k: Double) -> Double { 1 - pow(1 - k, 3) }
    private static func rnd(_ s: Double) -> Double { let x = sin(s * 12.9898) * 43758.5453; return x - floor(x) }
    private static func fade(_ t: Double, start: Double, dur: Double, fi: Double, fo: Double) -> Double {
        var a = 1.0
        let l = t - start, r = start + dur - t
        if fi > 0 { a = min(a, l / fi) }
        if fo > 0 { a = min(a, r / fo) }
        return clamp(a)
    }
    private static func alpha(_ img: CIImage, _ a: Double) -> CIImage {
        if a >= 0.999 { return img }
        return img.applyingFilter("CIColorMatrix", parameters: ["inputAVector": CIVector(x: 0, y: 0, z: 0, w: CGFloat(max(0, a)))])
    }
    private static func color(_ r: Double, _ g: Double, _ b: Double, _ a: Double, _ rect: CGRect) -> CIImage {
        CIImage(color: CIColor(red: CGFloat(r), green: CGFloat(g), blue: CGFloat(b), alpha: CGFloat(a))).cropped(to: rect)
    }
    private static func upright(_ img: CIImage) -> CIImage {
        img.transformed(by: CGAffineTransform(translationX: -img.extent.origin.x, y: -img.extent.origin.y))
    }

    func startRequest(_ req: AVAsynchronousVideoCompositionRequest) {
        guard let ins = req.videoCompositionInstruction as? UmaInstruction,
              let out = req.renderContext.newPixelBuffer() else {
            req.finish(with: NSError(domain: "Umacut", code: 1)); return
        }
        let size = req.renderContext.size
        let W = size.width, H = size.height, Wd = Double(W), Hd = Double(H)
        let rect = CGRect(origin: .zero, size: size)
        let t = req.compositionTime.seconds
        let c = ins.clip, sh = ins.shared
        let bgImg = CIImage(color: sh.bg).cropped(to: rect)
        var base = bgImg

        var src: CIImage? = nil
        if c.isImage {
            src = c.image
        } else if let pb = req.sourceFrame(byTrackID: ins.trackID) {
            src = CIImage(cvPixelBuffer: pb).oriented(c.orient)
        }

        if let s0 = src {
            var s = Self.upright(s0)
            if c.cr.contains(where: { $0 > 0.0005 }) {
                let e = s.extent
                let r = CGRect(x: e.minX + e.width * CGFloat(c.cr[0]), y: e.minY + e.height * CGFloat(c.cr[3]),
                               width: e.width * CGFloat(max(0.02, 1 - c.cr[0] - c.cr[2])), height: e.height * CGFloat(max(0.02, 1 - c.cr[1] - c.cr[3])))
                s = Self.upright(s.cropped(to: r))
            }
            let w0 = s.extent.width, h0 = s.extent.height
            var img = UmaFilters.apply(s, c.names, c.vals)
            if c.lookAmt < 0.999 {
                let b = UmaFilters.apply(s, c.bnames, c.bvals)
                img = Self.alpha(img, c.lookAmt).composited(over: b)
            }
            let p = Self.clamp((t - c.start) / max(0.01, c.dur))
            let a = Self.fade(t, start: c.start, dur: c.dur, fi: c.fi, fo: c.fo) * c.op
            if a > 0 {
                var z = c.fx.contains("zoom") ? 1 + 0.14 * p : 1
                if c.fx.contains("pulse") { z *= 1 + 0.04 * pow(max(0, sin(t * Double.pi * 2)), 6) }
                var ox = 0.0, oy = 0.0
                if c.fx.contains("shake") {
                    ox = (sin(t * 37) + sin(t * 23) * 0.7) * Wd * 0.006
                    oy = (cos(t * 29) + sin(t * 17) * 0.6) * Hd * 0.005
                }
                let rt = (c.rot.truncatingRemainder(dividingBy: 360) + 360).truncatingRemainder(dividingBy: 360)
                let swap = Int(rt.rounded()) % 180 != 0
                let sw = swap ? h0 : w0, shh = swap ? w0 : h0

                if c.fit == "blur" {
                    let s2 = max(W / w0, H / h0) * 1.1
                    var bb = s.transformed(by: CGAffineTransform(scaleX: s2, y: s2))
                    bb = bb.transformed(by: CGAffineTransform(translationX: (W - bb.extent.width) / 2 - bb.extent.origin.x,
                                                              y: (H - bb.extent.height) / 2 - bb.extent.origin.y))
                    bb = bb.clampedToExtent().applyingFilter("CIGaussianBlur", parameters: [kCIInputRadiusKey: Wd / 28]).cropped(to: rect)
                    bb = UmaFilters.matrix(bb, scale: 0.7, bias: 0)
                    base = Self.alpha(bb, a).composited(over: base)
                }

                let fitScale = (c.fit == "fit" || c.fit == "blur") ? min(W / sw, H / shh) : max(W / sw, H / shh)
                let sc = fitScale * CGFloat(z * c.zm)
                let tl = t - c.start
                var tp = 1.0
                if c.tr != "none" && tl < c.trd { tp = Self.easeOut(Self.clamp(tl / c.trd)) }
                let tr0 = c.start + c.dur - t
                var k = 0.0
                if c.to != "none" && tr0 < c.tod { k = 1 - Self.easeOut(Self.clamp(tr0 / c.tod)) }
                var al = a

                // canvas-style transform: image -> centred, flipped, rotated, animated, placed
                var m = CGAffineTransform(a: 1, b: 0, c: 0, d: -1, tx: 0, ty: h0)
                m = m.concatenating(CGAffineTransform(scaleX: sc, y: sc))
                m = m.concatenating(CGAffineTransform(translationX: -w0 * sc / 2, y: -h0 * sc / 2))
                if c.flip { m = m.concatenating(CGAffineTransform(scaleX: -1, y: 1)) }
                m = m.concatenating(CGAffineTransform(rotationAngle: CGFloat(rt * Double.pi / 180)))
                if k > 0 {
                    switch c.to {
                    case "fade": al *= 1 - k
                    case "slide": m = m.concatenating(CGAffineTransform(translationX: CGFloat(-k) * W, y: 0))
                    case "zoom": m = m.concatenating(CGAffineTransform(scaleX: CGFloat(1 + k * 0.6), y: CGFloat(1 + k * 0.6))); al *= 1 - k
                    case "spin":
                        m = m.concatenating(CGAffineTransform(scaleX: CGFloat(1 - k * 0.4), y: CGFloat(1 - k * 0.4)))
                        m = m.concatenating(CGAffineTransform(rotationAngle: CGFloat(k * 0.9)))
                        al *= 1 - k
                    case "down": m = m.concatenating(CGAffineTransform(translationX: 0, y: CGFloat(k) * H))
                    default: break
                    }
                }
                if tp < 1 {
                    switch c.tr {
                    case "slide": m = m.concatenating(CGAffineTransform(translationX: CGFloat(1 - tp) * W, y: 0))
                    case "fade": al *= tp
                    case "zoom": m = m.concatenating(CGAffineTransform(scaleX: CGFloat(1 + (1 - tp) * 0.7), y: CGFloat(1 + (1 - tp) * 0.7))); al *= tp
                    case "spin":
                        m = m.concatenating(CGAffineTransform(scaleX: CGFloat(0.6 + 0.4 * tp), y: CGFloat(0.6 + 0.4 * tp)))
                        m = m.concatenating(CGAffineTransform(rotationAngle: CGFloat((1 - tp) * -0.9)))
                        al *= tp
                    default: break
                    }
                }
                m = m.concatenating(CGAffineTransform(translationX: W / 2 + CGFloat(ox + c.px / 100 * Wd), y: H / 2 + CGFloat(oy + c.py / 100 * Hd)))
                m = m.concatenating(CGAffineTransform(a: 1, b: 0, c: 0, d: -1, tx: 0, ty: H))
                var placed = Self.alpha(img.transformed(by: m), al)
                if c.tr == "wipe" && tp < 1 {
                    placed = placed.cropped(to: CGRect(x: 0, y: 0, width: W * CGFloat(tp), height: H))
                }
                base = placed.composited(over: base)

                // colour effects over the whole frame
                if c.wm != 0 {
                    let col = c.wm > 0 ? Self.color(1, 140.0 / 255, 30.0 / 255, c.wm / 50 * 0.55, rect)
                                       : Self.color(30.0 / 255, 110.0 / 255, 1, -c.wm / 50 * 0.55, rect)
                    base = col.applyingFilter("CISoftLightBlendMode", parameters: [kCIInputBackgroundImageKey: base])
                }
                if c.fd > 0 {
                    base = Self.color(70.0 / 255, 70.0 / 255, 70.0 / 255, c.fd / 100, rect)
                        .applyingFilter("CIScreenBlendMode", parameters: [kCIInputBackgroundImageKey: base])
                }
                if c.tr == "flash" && tp < 1 {
                    base = Self.color(1, 1, 1, (1 - tp) * 0.9, rect).composited(over: base)
                }
                let vg = max(c.fx.contains("vignette") ? 0.72 : 0, c.vg / 100 * 0.9)
                if vg > 0, let grad = CIFilter(name: "CIRadialGradient", parameters: [
                    "inputCenter": CIVector(x: W / 2, y: H / 2),
                    "inputRadius0": CGFloat(min(Wd, Hd) * 0.3),
                    "inputRadius1": CGFloat(hypot(Wd, Hd) * 0.55),
                    "inputColor0": CIColor(red: 0, green: 0, blue: 0, alpha: 0),
                    "inputColor1": CIColor(red: 0, green: 0, blue: 0, alpha: CGFloat(vg))
                ])?.outputImage {
                    base = grad.cropped(to: rect).composited(over: base)
                }
                let gn = max(c.fx.contains("grain") ? 0.09 : 0, c.gr / 100 * 0.2)
                if gn > 0, let noise = CIFilter(name: "CIRandomGenerator")?.outputImage {
                    let f = floor(t * 24)
                    let g2 = noise.transformed(by: CGAffineTransform(translationX: CGFloat(Self.rnd(f) * 160), y: CGFloat(Self.rnd(f + 7) * 160)))
                        .applyingFilter("CIColorMatrix", parameters: [
                            "inputRVector": CIVector(x: 1, y: 0, z: 0, w: 0),
                            "inputGVector": CIVector(x: 1, y: 0, z: 0, w: 0),
                            "inputBVector": CIVector(x: 1, y: 0, z: 0, w: 0),
                            "inputAVector": CIVector(x: 0, y: 0, z: 0, w: 0),
                            "inputBiasVector": CIVector(x: 0, y: 0, z: 0, w: CGFloat(gn))
                        ]).cropped(to: rect)
                    base = g2.composited(over: base)
                }
                if c.fx.contains("glitch") {
                    let f = Int(floor(t * 12))
                    if f % 7 == 0 || f % 11 == 0 {
                        let fd = Double(f)
                        let snap = base
                        for q in 0..<6 {
                            let qd = Double(q)
                            let y = Self.rnd(fd * 10 + qd) * Hd
                            let hh = Hd * (0.02 + Self.rnd(fd + qd * 3) * 0.06)
                            let dx = (Self.rnd(fd * 3 + qd) - 0.5) * Wd * 0.08
                            let slice = snap.cropped(to: CGRect(x: 0, y: H - CGFloat(y + hh), width: W, height: CGFloat(hh)))
                                .transformed(by: CGAffineTransform(translationX: CGFloat(dx), y: 0))
                            base = slice.composited(over: base)
                        }
                        base = Self.color(1, 0, 60.0 / 255, 0.08, rect)
                            .applyingFilter("CIScreenBlendMode", parameters: [kCIInputBackgroundImageKey: base])
                    }
                }
                if c.fx.contains("bars") {
                    let bh = H * 0.11
                    base = Self.color(0, 0, 0, 1, CGRect(x: 0, y: 0, width: W, height: bh)).composited(over: base)
                    base = Self.color(0, 0, 0, 1, CGRect(x: 0, y: H - bh, width: W, height: bh)).composited(over: base)
                }
                if let mk = c.mask {
                    base = base.cropped(to: rect).applyingFilter("CIBlendWithAlphaMask", parameters: [
                        kCIInputBackgroundImageKey: bgImg, kCIInputMaskImageKey: mk
                    ])
                }
            }
        }

        // video overlays
        for o in sh.ovs where t >= o.start && t < o.start + o.dur {
            guard let pb = req.sourceFrame(byTrackID: o.trackID) else { continue }
            let v = Self.upright(CIImage(cvPixelBuffer: pb).oriented(o.orient))
            let vw = v.extent.width, vh = v.extent.height
            let ow = CGFloat(o.scale) * W, oh = ow * vh / max(vw, 1)
            let s = ow / max(vw, 1)
            let cx = CGFloat(o.x) * W, cy = H - CGFloat(o.y) * H
            let placed = v.transformed(by: CGAffineTransform(scaleX: s, y: s))
                .transformed(by: CGAffineTransform(translationX: cx - ow / 2, y: cy - oh / 2))
            base = Self.alpha(placed, o.op * Self.fade(t, start: o.start, dur: o.dur, fi: o.fi, fo: o.fo)).composited(over: base)
        }

        // text, stickers and photo overlays drawn by the editor
        for layer in sh.layers(at: t) {
            base = layer.composited(over: base)
        }

        base = base.cropped(to: rect)
        ctx.render(base, to: out, bounds: rect, colorSpace: CGColorSpace(name: CGColorSpace.sRGB))
        req.finish(withComposedVideoFrame: out)
    }
}

// The same colour steps the editor preview uses (brightness, contrast, saturate, hue, sepia, grayscale, blur).
enum UmaFilters {
    static func apply(_ input: CIImage, _ names: [String], _ vals: [Double]) -> CIImage {
        var img = input
        let ext = input.extent
        for (i, n) in names.enumerated() where i < vals.count {
            let v = vals[i]
            switch n {
            case "brightness":
                img = matrix(img, scale: v, bias: 0)
            case "contrast":
                img = matrix(img, scale: v, bias: 0.5 - 0.5 * v)
            case "saturate":
                img = img.applyingFilter("CIColorControls", parameters: [kCIInputSaturationKey: v])
            case "grayscale":
                img = img.applyingFilter("CIColorControls", parameters: [kCIInputSaturationKey: max(0, 1 - v)])
            case "sepia":
                img = img.applyingFilter("CISepiaTone", parameters: [kCIInputIntensityKey: min(1, v)])
            case "hue-rotate":
                img = img.applyingFilter("CIHueAdjust", parameters: [kCIInputAngleKey: v * Double.pi / 180])
            case "blur":
                if v > 0 {
                    img = img.clampedToExtent().applyingFilter("CIGaussianBlur", parameters: [kCIInputRadiusKey: v]).cropped(to: ext)
                }
            default:
                break
            }
        }
        return img
    }

    static func matrix(_ img: CIImage, scale: Double, bias: Double) -> CIImage {
        let s = CGFloat(scale), b = CGFloat(bias)
        return img.applyingFilter("CIColorMatrix", parameters: [
            "inputRVector": CIVector(x: s, y: 0, z: 0, w: 0),
            "inputGVector": CIVector(x: 0, y: s, z: 0, w: 0),
            "inputBVector": CIVector(x: 0, y: 0, z: s, w: 0),
            "inputAVector": CIVector(x: 0, y: 0, z: 0, w: 1),
            "inputBiasVector": CIVector(x: b, y: b, z: b, w: 0)
        ])
    }
}


/// Receives the picked photos and videos, keeps the original files (no re-encoding) and tells the web side where they are.
final class UmaPickerDelegate: NSObject, PHPickerViewControllerDelegate {
    private let call: CAPPluginCall
    private let done: () -> Void
    init(call: CAPPluginCall, done: @escaping () -> Void) { self.call = call; self.done = done }

    func picker(_ picker: PHPickerViewController, didFinishPicking results: [PHPickerResult]) {
        picker.dismiss(animated: true)
        if results.isEmpty { call.resolve(["files": [JSValue]()]); done(); return }
        let fm = FileManager.default
        let dir = fm.urls(for: .cachesDirectory, in: .userDomainMask)[0].appendingPathComponent("uma-media", isDirectory: true)
        try? fm.createDirectory(at: dir, withIntermediateDirectories: true)
        // tidy picks older than 14 days so the phone does not fill up (the editor keeps its own copy)
        if let old = try? fm.contentsOfDirectory(at: dir, includingPropertiesForKeys: [.contentModificationDateKey]) {
            let limit = Date().addingTimeInterval(-14 * 86400)
            for u in old where ((try? u.resourceValues(forKeys: [.contentModificationDateKey]).contentModificationDate) ?? Date()) < limit {
                try? fm.removeItem(at: u)
            }
        }
        var out = [JSObject?](repeating: nil, count: results.count)
        let lock = NSLock()
        func put(_ i: Int, _ o: JSObject) { lock.lock(); out[i] = o; lock.unlock() }
        let group = DispatchGroup()
        for (i, r) in results.enumerated() {
            let p = r.itemProvider
            let isVideo = p.hasItemConformingToTypeIdentifier(UTType.movie.identifier)
            let type = isVideo ? UTType.movie.identifier : UTType.image.identifier
            group.enter()
            p.loadFileRepresentation(forTypeIdentifier: type) { url, _ in
                defer { group.leave() }
                guard let url = url else { return }
                let name = p.suggestedName ?? (isVideo ? "video" : "photo")
                if isVideo {
                    let ext = url.pathExtension.isEmpty ? "mov" : url.pathExtension.lowercased()
                    let dest = dir.appendingPathComponent(UUID().uuidString + "." + ext)
                    // moving is instant; copy only if the system will not let go of the file
                    if (try? FileManager.default.moveItem(at: url, to: dest)) == nil {
                        do { try FileManager.default.copyItem(at: url, to: dest) } catch { return }
                    }
                    let size = (try? FileManager.default.attributesOfItem(atPath: dest.path)[.size] as? NSNumber)?.intValue ?? 0
                    put(i, ["path": dest.path, "name": name, "type": ext == "mp4" ? "video/mp4" : "video/quicktime", "kind": "video", "size": size])
                } else {
                    // photos become JPEG so every part of the app can show them
                    let dest = dir.appendingPathComponent(UUID().uuidString + ".jpg")
                    guard let img = UIImage(contentsOfFile: url.path), let data = img.jpegData(compressionQuality: 0.92) else { return }
                    do { try data.write(to: dest) } catch { return }
                    put(i, ["path": dest.path, "name": name, "type": "image/jpeg", "kind": "image", "size": data.count])
                }
            }
        }
        group.notify(queue: .main) {
            let list: [JSValue] = out.compactMap { $0 }.map { $0 as JSValue }
            self.call.resolve(["files": list])
            self.done()
        }
    }
}
