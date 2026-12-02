package online.umacut.app;

import android.content.ContentResolver;
import android.content.ContentValues;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.provider.MediaStore;
import android.util.Base64;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

/** Saves photos and videos made in Umacut into the phone's gallery (Pictures/Umacut and Movies/Umacut). */
@CapacitorPlugin(name = "SaveMedia")
public class SaveMediaPlugin extends Plugin {
    private final Map<String, File> files = new HashMap<>();

    @PluginMethod
    public void begin(PluginCall call) {
        try {
            String ext = call.getString("ext", "bin");
            File f = File.createTempFile("uma", "." + ext, getContext().getCacheDir());
            String id = UUID.randomUUID().toString();
            files.put(id, f);
            JSObject r = new JSObject();
            r.put("id", id);
            call.resolve(r);
        } catch (Exception e) {
            call.reject(e.getMessage());
        }
    }

    @PluginMethod
    public void append(PluginCall call) {
        File f = files.get(call.getString("id"));
        if (f == null) { call.reject("no file"); return; }
        try (FileOutputStream o = new FileOutputStream(f, true)) {
            o.write(Base64.decode(call.getString("data", ""), Base64.DEFAULT));
            call.resolve();
        } catch (Exception e) {
            call.reject(e.getMessage());
        }
    }

    @PluginMethod
    public void finish(PluginCall call) {
        File f = files.remove(call.getString("id"));
        if (f == null) { call.reject("no file"); return; }
        boolean video = "video".equals(call.getString("kind", "photo"));
        String fn = f.getName();
        String ext = fn.contains(".") ? fn.substring(fn.lastIndexOf('.')) : (video ? ".mp4" : ".jpg");
        String name = "Umacut_" + System.currentTimeMillis() + ext;
        String mime = video ? (ext.equals(".webm") ? "video/webm" : "video/mp4") : (ext.equals(".png") ? "image/png" : "image/jpeg");
        try {
            ContentResolver cr = getContext().getContentResolver();
            ContentValues v = new ContentValues();
            v.put(MediaStore.MediaColumns.DISPLAY_NAME, name);
            v.put(MediaStore.MediaColumns.MIME_TYPE, mime);
            Uri coll;
            if (Build.VERSION.SDK_INT >= 29) {
                v.put(MediaStore.MediaColumns.RELATIVE_PATH, (video ? Environment.DIRECTORY_MOVIES : Environment.DIRECTORY_PICTURES) + "/Umacut");
                v.put(MediaStore.MediaColumns.IS_PENDING, 1);
                coll = video ? MediaStore.Video.Media.getContentUri(MediaStore.VOLUME_EXTERNAL_PRIMARY)
                             : MediaStore.Images.Media.getContentUri(MediaStore.VOLUME_EXTERNAL_PRIMARY);
            } else {
                coll = video ? MediaStore.Video.Media.EXTERNAL_CONTENT_URI : MediaStore.Images.Media.EXTERNAL_CONTENT_URI;
                File dir = new File(Environment.getExternalStoragePublicDirectory(video ? Environment.DIRECTORY_MOVIES : Environment.DIRECTORY_PICTURES), "Umacut");
                dir.mkdirs();
                v.put(MediaStore.MediaColumns.DATA, new File(dir, name).getAbsolutePath());
            }
            Uri uri = cr.insert(coll, v);
            if (uri == null) throw new IOException("Could not save");
            try (OutputStream o = cr.openOutputStream(uri); InputStream in = new FileInputStream(f)) {
                if (o == null) throw new IOException("Could not save");
                byte[] b = new byte[65536];
                int n;
                while ((n = in.read(b)) > 0) o.write(b, 0, n);
            }
            if (Build.VERSION.SDK_INT >= 29) {
                ContentValues u = new ContentValues();
                u.put(MediaStore.MediaColumns.IS_PENDING, 0);
                cr.update(uri, u, null, null);
            }
            f.delete();
            call.resolve();
        } catch (Exception e) {
            call.reject(e.getMessage());
        }
    }
}
