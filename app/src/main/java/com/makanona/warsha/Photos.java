package com.makanona.warsha;

import android.content.ContentProvider;
import android.content.ContentValues;
import android.content.Context;
import android.database.Cursor;
import android.database.MatrixCursor;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Matrix;
import android.media.ExifInterface;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.provider.OpenableColumns;

import org.json.JSONArray;

import java.io.File;
import java.io.FileNotFoundException;
import java.io.FileOutputStream;
import java.io.InputStream;

/** صور نماذج الاستلام. المزوّد يسمح للكاميرا بالكتابة في ملف مؤقت واحد فقط، وبإذن مؤقت. */
public class Photos extends ContentProvider {
    private static final int MAX = 1400;

    static File dir(Context c) { File d = new File(c.getFilesDir(), "photos"); d.mkdirs(); return d; }
    static File shot(Context c) { return new File(c.getCacheDir(), "shot.jpg"); }
    /** صورة السؤال للمشاركة: للقراءة فقط. */
    static File card(Context c) { return new File(c.getCacheDir(), "card.jpg"); }
    static Uri cardUri(Context c) { return Uri.parse("content://" + c.getPackageName() + ".shot/card.jpg"); }
    static Uri uri(Context c) { return Uri.parse("content://" + c.getPackageName() + ".shot/shot.jpg"); }

    static synchronized void done(String key) { try { Store.set("shots", new JSONArray(Store.get("shots", "[]")).put(key).toString()); } catch (Exception ignored) { } }
    static synchronized String take() { String s = Store.get("shots", "[]"); if (!"[]".equals(s)) Store.set("shots", "[]"); return s; }

    /** يصغّر الصورة إلى 1400 بكسل ويعدّل اتجاهها. */
    static boolean save(Context c, Uri u, String id) {
        File out = new File(dir(c), id + ".jpg");
        try {
            BitmapFactory.Options o = new BitmapFactory.Options();
            o.inJustDecodeBounds = true;
            try (InputStream s = c.getContentResolver().openInputStream(u)) { BitmapFactory.decodeStream(s, null, o); }
            int big = Math.max(o.outWidth, o.outHeight), deg = 0;
            if (big <= 0) return false;
            o = new BitmapFactory.Options();
            for (o.inSampleSize = 1; big / (o.inSampleSize * 2) >= MAX; ) o.inSampleSize *= 2;
            Bitmap b;
            try (InputStream s = c.getContentResolver().openInputStream(u)) { b = BitmapFactory.decodeStream(s, null, o); }
            if (b == null) return false;
            try (InputStream s = c.getContentResolver().openInputStream(u)) {
                int r = new ExifInterface(s).getAttributeInt(ExifInterface.TAG_ORIENTATION, 1);
                deg = r == ExifInterface.ORIENTATION_ROTATE_90 ? 90 : r == ExifInterface.ORIENTATION_ROTATE_180 ? 180 : r == ExifInterface.ORIENTATION_ROTATE_270 ? 270 : 0;
            } catch (Exception ignored) { }
            float k = Math.min(1f, (float) MAX / Math.max(b.getWidth(), b.getHeight()));
            Matrix m = new Matrix();
            m.postScale(k, k);
            m.postRotate(deg);
            Bitmap z = Bitmap.createBitmap(b, 0, 0, b.getWidth(), b.getHeight(), m, true);
            try (FileOutputStream f = new FileOutputStream(out)) { if (!z.compress(Bitmap.CompressFormat.JPEG, 80, f)) return false; }
            return true;
        } catch (Exception | OutOfMemoryError e) { out.delete(); return false; }
        finally { shot(c).delete(); }
    }

    @Override public boolean onCreate() { return true; }
    @Override public ParcelFileDescriptor openFile(Uri u, String mode) throws FileNotFoundException {
        if ("/card.jpg".equals(u.getPath())) return ParcelFileDescriptor.open(card(getContext()), ParcelFileDescriptor.MODE_READ_ONLY);
        if (!"/shot.jpg".equals(u.getPath())) throw new FileNotFoundException();
        return ParcelFileDescriptor.open(shot(getContext()), ParcelFileDescriptor.parseMode(mode));
    }
    @Override public String getType(Uri u) { return "image/jpeg"; }
    @Override public Cursor query(Uri u, String[] p, String s, String[] a, String o) {
        MatrixCursor c = new MatrixCursor(new String[]{OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE});
        boolean k = "/card.jpg".equals(u.getPath());
        c.addRow(new Object[]{k ? "card.jpg" : "shot.jpg", (k ? card(getContext()) : shot(getContext())).length()});
        return c;
    }
    @Override public Uri insert(Uri u, ContentValues v) { return null; }
    @Override public int delete(Uri u, String s, String[] a) { return 0; }
    @Override public int update(Uri u, ContentValues v, String s, String[] a) { return 0; }
}
