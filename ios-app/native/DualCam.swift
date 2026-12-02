import UIKit
import AVFoundation
import Photos

/// Records the back and front cameras at the same time, then joins them into one
/// split-screen video (back on top, front below) and saves it to Photos.
final class DualCamController: UIViewController, AVCaptureVideoDataOutputSampleBufferDelegate, AVCaptureAudioDataOutputSampleBufferDelegate {
    var onDone: ((URL?, String?) -> Void)?

    private let session = AVCaptureMultiCamSession()
    private let queue = DispatchQueue(label: "online.umacut.dualcam")
    private let backOut = AVCaptureVideoDataOutput()
    private let frontOut = AVCaptureVideoDataOutput()
    private let audioOut = AVCaptureAudioDataOutput()
    private let backPreview = UIView()
    private let frontPreview = UIView()
    private var backLayer: AVCaptureVideoPreviewLayer?
    private var frontLayer: AVCaptureVideoPreviewLayer?

    private var recording = false
    private var finished = false
    private var wBack: AVAssetWriter?
    private var wFront: AVAssetWriter?
    private var vBack: AVAssetWriterInput?
    private var vFront: AVAssetWriterInput?
    private var aBack: AVAssetWriterInput?
    private let urlBack = FileManager.default.temporaryDirectory.appendingPathComponent("uma-dual-back.mp4")
    private let urlFront = FileManager.default.temporaryDirectory.appendingPathComponent("uma-dual-front.mp4")

    private let recButton = UIButton(type: .custom)
    private let closeButton = UIButton(type: .system)
    private let timeLabel = UILabel()
    private let busy = UIActivityIndicatorView(style: .large)
    private var timer: Timer?
    private var startDate = Date()

    override var prefersStatusBarHidden: Bool { true }

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = .black
        backPreview.backgroundColor = .black
        frontPreview.backgroundColor = .black
        view.addSubview(backPreview)
        view.addSubview(frontPreview)

        recButton.backgroundColor = .systemRed
        recButton.layer.cornerRadius = 36
        recButton.layer.borderColor = UIColor.white.cgColor
        recButton.layer.borderWidth = 5
        recButton.addTarget(self, action: #selector(toggle), for: .touchUpInside)
        view.addSubview(recButton)

        closeButton.setTitle("✕", for: .normal)
        closeButton.titleLabel?.font = .systemFont(ofSize: 22, weight: .bold)
        closeButton.tintColor = .white
        closeButton.backgroundColor = UIColor(white: 0, alpha: 0.45)
        closeButton.layer.cornerRadius = 22
        closeButton.addTarget(self, action: #selector(closeTapped), for: .touchUpInside)
        view.addSubview(closeButton)

        timeLabel.textColor = .white
        timeLabel.font = .monospacedDigitSystemFont(ofSize: 16, weight: .semibold)
        timeLabel.textAlignment = .center
        timeLabel.backgroundColor = UIColor(white: 0, alpha: 0.45)
        timeLabel.layer.cornerRadius = 14
        timeLabel.clipsToBounds = true
        timeLabel.text = "Dual camera"
        view.addSubview(timeLabel)

        busy.color = .white
        busy.hidesWhenStopped = true
        view.addSubview(busy)

        queue.async { self.configure() }
    }

    override func viewDidLayoutSubviews() {
        super.viewDidLayoutSubviews()
        let b = view.bounds
        let half = b.height / 2
        backPreview.frame = CGRect(x: 0, y: 0, width: b.width, height: half - 1)
        frontPreview.frame = CGRect(x: 0, y: half + 1, width: b.width, height: half - 1)
        backLayer?.frame = backPreview.bounds
        frontLayer?.frame = frontPreview.bounds
        let safe = view.safeAreaInsets
        recButton.frame = CGRect(x: b.midX - 36, y: b.height - safe.bottom - 100, width: 72, height: 72)
        closeButton.frame = CGRect(x: 16, y: safe.top + 12, width: 44, height: 44)
        timeLabel.frame = CGRect(x: b.midX - 70, y: safe.top + 18, width: 140, height: 30)
        busy.center = CGPoint(x: b.midX, y: b.midY)
    }

    private func fail(_ msg: String) {
        DispatchQueue.main.async {
            self.dismiss(animated: true) { self.onDone?(nil, msg) }
        }
    }

    private func pickFormat(_ d: AVCaptureDevice) {
        let ok = d.formats.filter { f in
            let dim = CMVideoFormatDescriptionGetDimensions(f.formatDescription)
            return f.isMultiCamSupported && dim.width <= 1920 && dim.height <= 1080
        }
        guard let best = ok.max(by: {
            CMVideoFormatDescriptionGetDimensions($0.formatDescription).width < CMVideoFormatDescriptionGetDimensions($1.formatDescription).width
        }) else { return }
        do {
            try d.lockForConfiguration()
            d.activeFormat = best
            d.unlockForConfiguration()
        } catch {}
    }

    private func configure() {
        guard AVCaptureMultiCamSession.isMultiCamSupported else {
            fail("This iPhone cannot record with two cameras at once.")
            return
        }
        guard let back = AVCaptureDevice.default(.builtInWideAngleCamera, for: .video, position: .back),
              let front = AVCaptureDevice.default(.builtInWideAngleCamera, for: .video, position: .front),
              let bIn = try? AVCaptureDeviceInput(device: back),
              let fIn = try? AVCaptureDeviceInput(device: front) else {
            fail("The cameras could not start.")
            return
        }
        session.beginConfiguration()
        guard session.canAddInput(bIn), session.canAddInput(fIn) else {
            session.commitConfiguration()
            fail("The cameras could not start.")
            return
        }
        session.addInputWithNoConnections(bIn)
        session.addInputWithNoConnections(fIn)
        pickFormat(back)
        pickFormat(front)

        for o in [backOut, frontOut] {
            o.videoSettings = [kCVPixelBufferPixelFormatTypeKey as String: kCVPixelFormatType_32BGRA]
            o.alwaysDiscardsLateVideoFrames = true
            if session.canAddOutput(o) { session.addOutputWithNoConnections(o) }
            o.setSampleBufferDelegate(self, queue: queue)
        }
        guard let bPort = bIn.ports(for: .video, sourceDeviceType: back.deviceType, sourceDevicePosition: .back).first,
              let fPort = fIn.ports(for: .video, sourceDeviceType: front.deviceType, sourceDevicePosition: .front).first else {
            session.commitConfiguration()
            fail("The cameras could not start.")
            return
        }
        let bc = AVCaptureConnection(inputPorts: [bPort], output: backOut)
        let fc = AVCaptureConnection(inputPorts: [fPort], output: frontOut)
        if session.canAddConnection(bc) { session.addConnection(bc) }
        if session.canAddConnection(fc) { session.addConnection(fc) }
        if bc.isVideoOrientationSupported { bc.videoOrientation = .portrait }
        if fc.isVideoOrientationSupported { fc.videoOrientation = .portrait }
        if fc.isVideoMirroringSupported {
            fc.automaticallyAdjustsVideoMirroring = false
            fc.isVideoMirrored = true
        }

        // live previews
        var bl: AVCaptureVideoPreviewLayer?
        var fl: AVCaptureVideoPreviewLayer?
        DispatchQueue.main.sync {
            bl = AVCaptureVideoPreviewLayer(sessionWithNoConnection: session)
            fl = AVCaptureVideoPreviewLayer(sessionWithNoConnection: session)
            bl?.videoGravity = .resizeAspectFill
            fl?.videoGravity = .resizeAspectFill
        }
        if let bl = bl, let fl = fl {
            let blc = AVCaptureConnection(inputPort: bPort, videoPreviewLayer: bl)
            let flc = AVCaptureConnection(inputPort: fPort, videoPreviewLayer: fl)
            if session.canAddConnection(blc) { session.addConnection(blc) }
            if session.canAddConnection(flc) { session.addConnection(flc) }
            if blc.isVideoOrientationSupported { blc.videoOrientation = .portrait }
            if flc.isVideoOrientationSupported { flc.videoOrientation = .portrait }
        }

        // microphone
        if let mic = AVCaptureDevice.default(for: .audio),
           let mIn = try? AVCaptureDeviceInput(device: mic),
           session.canAddInput(mIn) {
            session.addInputWithNoConnections(mIn)
            if session.canAddOutput(audioOut) {
                session.addOutputWithNoConnections(audioOut)
                audioOut.setSampleBufferDelegate(self, queue: queue)
                if let ap = mIn.ports(for: .audio, sourceDeviceType: mic.deviceType, sourceDevicePosition: .back).first ?? mIn.ports.first(where: { $0.mediaType == .audio }) {
                    let ac = AVCaptureConnection(inputPorts: [ap], output: audioOut)
                    if session.canAddConnection(ac) { session.addConnection(ac) }
                }
            }
        }
        session.commitConfiguration()
        if session.hardwareCost > 1.0 {
            fail("This iPhone cannot run both cameras at this quality.")
            return
        }
        session.startRunning()
        DispatchQueue.main.async {
            if let bl = bl { bl.frame = self.backPreview.bounds; self.backPreview.layer.addSublayer(bl); self.backLayer = bl }
            if let fl = fl { fl.frame = self.frontPreview.bounds; self.frontPreview.layer.addSublayer(fl); self.frontLayer = fl }
        }
    }

    @objc private func closeTapped() {
        if recording { return }
        queue.async { self.session.stopRunning() }
        dismiss(animated: true) { self.onDone?(nil, "cancel") }
    }

    @objc private func toggle() {
        if finished { return }
        if !recording {
            queue.async {
                self.wBack = nil; self.wFront = nil
                self.recording = true
            }
            startDate = Date()
            recButton.layer.cornerRadius = 12
            closeButton.isHidden = true
            timer = Timer.scheduledTimer(withTimeInterval: 0.25, repeats: true) { [weak self] _ in
                guard let self = self else { return }
                let s = Int(Date().timeIntervalSince(self.startDate))
                self.timeLabel.text = String(format: "● %d:%02d", s / 60, s % 60)
            }
        } else {
            finished = true
            timer?.invalidate()
            timeLabel.text = "Saving…"
            recButton.isEnabled = false
            busy.startAnimating()
            queue.async { self.stopAndSave() }
        }
    }

    private func makeWriter(_ url: URL, _ sb: CMSampleBuffer, audio: Bool) -> (AVAssetWriter, AVAssetWriterInput, AVAssetWriterInput?)? {
        guard let px = CMSampleBufferGetImageBuffer(sb) else { return nil }
        let w = CVPixelBufferGetWidth(px), h = CVPixelBufferGetHeight(px)
        try? FileManager.default.removeItem(at: url)
        guard let wr = try? AVAssetWriter(outputURL: url, fileType: .mp4) else { return nil }
        let vi = AVAssetWriterInput(mediaType: .video, outputSettings: [
            AVVideoCodecKey: AVVideoCodecType.h264,
            AVVideoWidthKey: w,
            AVVideoHeightKey: h,
            AVVideoCompressionPropertiesKey: [AVVideoAverageBitRateKey: 6_000_000]
        ])
        vi.expectsMediaDataInRealTime = true
        guard wr.canAdd(vi) else { return nil }
        wr.add(vi)
        var ai: AVAssetWriterInput? = nil
        if audio {
            let a = AVAssetWriterInput(mediaType: .audio, outputSettings: [
                AVFormatIDKey: kAudioFormatMPEG4AAC,
                AVNumberOfChannelsKey: 1,
                AVSampleRateKey: 44100,
                AVEncoderBitRateKey: 96000
            ])
            a.expectsMediaDataInRealTime = true
            if wr.canAdd(a) { wr.add(a); ai = a }
        }
        guard wr.startWriting() else { return nil }
        wr.startSession(atSourceTime: CMSampleBufferGetPresentationTimeStamp(sb))
        return (wr, vi, ai)
    }

    func captureOutput(_ output: AVCaptureOutput, didOutput sampleBuffer: CMSampleBuffer, from connection: AVCaptureConnection) {
        guard recording else { return }
        if output === backOut {
            if wBack == nil, let m = makeWriter(urlBack, sampleBuffer, audio: true) { wBack = m.0; vBack = m.1; aBack = m.2 }
            if let v = vBack, v.isReadyForMoreMediaData, wBack?.status == .writing { v.append(sampleBuffer) }
        } else if output === frontOut {
            if wFront == nil, let m = makeWriter(urlFront, sampleBuffer, audio: false) { wFront = m.0; vFront = m.1 }
            if let v = vFront, v.isReadyForMoreMediaData, wFront?.status == .writing { v.append(sampleBuffer) }
        } else if output === audioOut {
            if let a = aBack, a.isReadyForMoreMediaData, wBack?.status == .writing { a.append(sampleBuffer) }
        }
    }

    private func stopAndSave() {
        recording = false
        session.stopRunning()
        let group = DispatchGroup()
        for (w, inputs) in [(wBack, [vBack, aBack]), (wFront, [vFront])] {
            guard let w = w, w.status == .writing else { continue }
            inputs.forEach { $0?.markAsFinished() }
            group.enter()
            w.finishWriting { group.leave() }
        }
        group.notify(queue: queue) {
            guard self.wBack?.status == .completed, self.wFront?.status == .completed else {
                self.fail("The recording could not be saved.")
                return
            }
            DualCamController.compose(back: self.urlBack, front: self.urlFront) { out in
                guard let out = out else { self.fail("The video could not be joined."); return }
                PHPhotoLibrary.shared().performChanges({
                    _ = PHAssetCreationRequest.creationRequestForAssetFromVideo(atFileURL: out)
                }) { _, _ in
                    DispatchQueue.main.async {
                        self.busy.stopAnimating()
                        self.dismiss(animated: true) { self.onDone?(out, nil) }
                    }
                }
            }
        }
    }

    /// Back camera on the top half, front camera on the bottom half, 1080x1920.
    static func compose(back: URL, front: URL, done: @escaping (URL?) -> Void) {
        let comp = AVMutableComposition()
        let ab = AVURLAsset(url: back), af = AVURLAsset(url: front)
        guard let tb = ab.tracks(withMediaType: .video).first,
              let tf = af.tracks(withMediaType: .video).first,
              let cb = comp.addMutableTrack(withMediaType: .video, preferredTrackID: kCMPersistentTrackID_Invalid),
              let cf = comp.addMutableTrack(withMediaType: .video, preferredTrackID: kCMPersistentTrackID_Invalid) else { done(nil); return }
        let dur = CMTimeMinimum(ab.duration, af.duration)
        guard dur.seconds > 0.2 else { done(nil); return }
        let range = CMTimeRange(start: .zero, duration: dur)
        do {
            try cb.insertTimeRange(range, of: tb, at: .zero)
            try cf.insertTimeRange(range, of: tf, at: .zero)
        } catch { done(nil); return }
        if let ta = ab.tracks(withMediaType: .audio).first,
           let ca = comp.addMutableTrack(withMediaType: .audio, preferredTrackID: kCMPersistentTrackID_Invalid) {
            try? ca.insertTimeRange(range, of: ta, at: .zero)
        }
        let W: CGFloat = 1080, H: CGFloat = 1920, half = H / 2
        func place(_ track: AVMutableCompositionTrack, _ src: AVAssetTrack, top: CGFloat) -> AVMutableVideoCompositionLayerInstruction {
            let sz = src.naturalSize
            let sc = max(W / sz.width, half / sz.height)
            let cropW = W / sc, cropH = half / sc
            let crop = CGRect(x: (sz.width - cropW) / 2, y: (sz.height - cropH) / 2, width: cropW, height: cropH)
            let t = CGAffineTransform(translationX: -crop.minX, y: -crop.minY)
                .concatenating(CGAffineTransform(scaleX: sc, y: sc))
                .concatenating(CGAffineTransform(translationX: 0, y: top))
            let li = AVMutableVideoCompositionLayerInstruction(assetTrack: track)
            li.setCropRectangle(crop, at: .zero)
            li.setTransform(t, at: .zero)
            return li
        }
        let ins = AVMutableVideoCompositionInstruction()
        ins.timeRange = range
        ins.layerInstructions = [place(cf, tf, top: half), place(cb, tb, top: 0)]
        let vc = AVMutableVideoComposition()
        vc.instructions = [ins]
        vc.renderSize = CGSize(width: W, height: H)
        vc.frameDuration = CMTime(value: 1, timescale: 30)
        let out = FileManager.default.temporaryDirectory.appendingPathComponent("umacut-dual-\(Int(Date().timeIntervalSince1970)).mp4")
        try? FileManager.default.removeItem(at: out)
        guard let ex = AVAssetExportSession(asset: comp, presetName: AVAssetExportPresetHighestQuality) else { done(nil); return }
        ex.outputURL = out
        ex.outputFileType = .mp4
        ex.videoComposition = vc
        ex.exportAsynchronously {
            done(ex.status == .completed ? out : nil)
        }
    }
}
