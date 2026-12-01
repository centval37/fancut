import UIKit
import Capacitor
import Photos
import AVFoundation
import CoreImage

// Umacut's native add-ons, registered when the app starts:
// - saving pictures and videos to the Photos app
// - fast video export with Apple's own video engine (AVFoundation)
class MainViewController: CAPBridgeViewController {
    override open func capacitorDidLoad() {
        bridge?.registerPluginInstance(SaveMediaPlugin())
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
        CAPPluginMethod(name: "cancelExport", returnType: CAPPluginReturnPromise)
    ]
    private var files: [String: URL] = [:]
    private var session: AVAssetExportSession?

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

    private func saveToPhotos(_ url: URL, isVideo: Bool, done: @escaping (Bool, String?) -> Void) {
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
                try? FileManager.default.removeItem(at: url)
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
        let clips = (call.getArray("clips") ?? []).compactMap { $0 as? JSObject }
        let audios = (call.getArray("audio") ?? []).compactMap { $0 as? JSObject }
        if clips.isEmpty { call.reject("no clips"); return }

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
        var instructions: [AVVideoCompositionInstructionProtocol] = []
        var cursor = CMTime.zero

        do {
            for c in clips {
                guard let fid = c["file"] as? String, let url = files[fid] else { call.reject("missing clip"); return }
                let asset = AVURLAsset(url: url)
                guard let sv = asset.tracks(withMediaType: .video).first else { call.reject("no video in clip"); return }
                let speed = max(0.1, num(c, "speed", 1))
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
                let outDur = secs(srcDur.seconds / speed)
                if abs(speed - 1) > 0.001 {
                    let r = CMTimeRange(start: cursor, duration: srcDur)
                    vTrack.scaleTimeRange(r, toDuration: outDur)
                    mainAudio?.scaleTimeRange(r, toDuration: outDur)
                }
                if let mp = mainParams {
                    addVolume(mp, vol: num(c, "vol", 1), start: cursor, dur: outDur, fi: 0, fo: 0)
                }
                let names = (c["ops"] as? JSArray ?? []).compactMap { ($0 as? JSArray)?.first as? String }
                let vals = (c["ops"] as? JSArray ?? []).compactMap { a -> Double? in
                    guard let arr = a as? JSArray, arr.count > 1 else { return nil }
                    if let n = arr[1] as? NSNumber { return n.doubleValue }
                    if let n = arr[1] as? Double { return n }
                    if let n = arr[1] as? Int { return Double(n) }
                    return nil
                }
                instructions.append(UmaInstruction(range: CMTimeRange(start: cursor, duration: outDur), trackID: vTrack.trackID,
                                                   transform: sv.preferredTransform, names: names, vals: vals))
                cursor = CMTimeAdd(cursor, outDur)
            }
        } catch {
            call.reject("could not read a clip"); return
        }
        if cursor.seconds <= 0 { call.reject("empty"); return }

        var mix: [AVMutableAudioMixInputParameters] = []
        if let mp = mainParams { mix.append(mp) }
        for a in audios {
            guard let fid = a["file"] as? String, let url = files[fid] else { continue }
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

        let vc = AVMutableVideoComposition()
        vc.customVideoCompositorClass = UmaCompositor.self
        vc.renderSize = CGSize(width: w, height: h)
        vc.frameDuration = CMTime(value: 1, timescale: CMTimeScale(fps))
        vc.instructions = instructions

        guard let ex = AVAssetExportSession(asset: comp, presetName: AVAssetExportPresetHighestQuality) else {
            call.reject("export not available"); return
        }
        let out = FileManager.default.temporaryDirectory.appendingPathComponent("umacut-" + UUID().uuidString + ".mp4")
        ex.outputURL = out
        ex.outputFileType = .mp4
        ex.videoComposition = vc
        let am = AVMutableAudioMix()
        am.inputParameters = mix
        ex.audioMix = am
        ex.shouldOptimizeForNetworkUse = true
        session = ex
        ex.exportAsynchronously { [weak self] in
            self?.session = nil
            switch ex.status {
            case .completed:
                self?.saveToPhotos(out, isVideo: true) { ok, err in
                    if ok { call.resolve(["saved": true]) } else { call.reject(err ?? "save failed") }
                }
            case .cancelled:
                call.reject("cancelled")
            default:
                call.reject(ex.error?.localizedDescription ?? "export failed")
            }
        }
    }

    @objc func exportProgress(_ call: CAPPluginCall) {
        call.resolve(["p": Double(session?.progress ?? 1)])
    }

    @objc func cancelExport(_ call: CAPPluginCall) {
        session?.cancelExport()
        call.resolve()
    }
}

// One instruction per clip: which source track, how it is turned, and its colour steps.
final class UmaInstruction: NSObject, AVVideoCompositionInstructionProtocol {
    let timeRange: CMTimeRange
    let enablePostProcessing: Bool = false
    let containsTweening: Bool = true
    let requiredSourceTrackIDs: [NSValue]?
    let passthroughTrackID: CMPersistentTrackID = kCMPersistentTrackID_Invalid
    let trackID: CMPersistentTrackID
    let orient: CGImagePropertyOrientation
    let names: [String]
    let vals: [Double]

    init(range: CMTimeRange, trackID: CMPersistentTrackID, transform t: CGAffineTransform, names: [String], vals: [Double]) {
        self.timeRange = range
        self.trackID = trackID
        self.requiredSourceTrackIDs = [NSNumber(value: trackID)]
        self.names = names
        self.vals = vals
        if t.a == 0 && t.b == 1 && t.c == -1 && t.d == 0 {
            self.orient = .right
        } else if t.a == 0 && t.b == -1 && t.c == 1 && t.d == 0 {
            self.orient = .left
        } else if t.a == -1 && t.b == 0 && t.c == 0 && t.d == -1 {
            self.orient = .down
        } else {
            self.orient = .up
        }
        super.init()
    }
}

// Draws each frame: turn it upright, apply the colour steps, fill the frame, done on the graphics chip.
final class UmaCompositor: NSObject, AVVideoCompositing {
    var sourcePixelBufferAttributes: [String: any Sendable]? {
        [kCVPixelBufferPixelFormatTypeKey as String: kCVPixelFormatType_32BGRA]
    }
    var requiredPixelBufferAttributesForRenderContext: [String: any Sendable] {
        [kCVPixelBufferPixelFormatTypeKey as String: kCVPixelFormatType_32BGRA]
    }
    private let ctx = CIContext(options: [.workingColorSpace: CGColorSpace(name: CGColorSpace.sRGB)!])

    func renderContextChanged(_ newRenderContext: AVVideoCompositionRenderContext) {}

    func startRequest(_ req: AVAsynchronousVideoCompositionRequest) {
        guard let ins = req.videoCompositionInstruction as? UmaInstruction,
              let src = req.sourceFrame(byTrackID: ins.trackID),
              let out = req.renderContext.newPixelBuffer() else {
            req.finish(with: NSError(domain: "Umacut", code: 1)); return
        }
        let size = req.renderContext.size
        var img = CIImage(cvPixelBuffer: src).oriented(ins.orient)
        img = img.transformed(by: CGAffineTransform(translationX: -img.extent.origin.x, y: -img.extent.origin.y))
        img = UmaFilters.apply(img, ins.names, ins.vals)
        let e = img.extent
        let s = max(size.width / max(e.width, 1), size.height / max(e.height, 1))
        img = img.transformed(by: CGAffineTransform(scaleX: s, y: s))
        let e2 = img.extent
        img = img.transformed(by: CGAffineTransform(translationX: (size.width - e2.width) / 2 - e2.origin.x,
                                                    y: (size.height - e2.height) / 2 - e2.origin.y))
        let rect = CGRect(origin: .zero, size: size)
        img = img.cropped(to: rect).composited(over: CIImage(color: CIColor.black).cropped(to: rect))
        ctx.render(img, to: out, bounds: rect, colorSpace: CGColorSpace(name: CGColorSpace.sRGB))
        req.finish(withComposedVideoFrame: out)
    }

    func cancelAllPendingVideoCompositionRequests() {}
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
