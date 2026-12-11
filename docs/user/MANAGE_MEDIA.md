# Manage Media

![Media library](../assets/screenshots/media-desktop.webp)

## 1. What the library holds

Every file you upload or save from the studio: images, video, and audio. Records live in `media_assets`; the bytes live in a **private** storage bucket.

## 2. Upload

1. Open **Media Library**.
2. Press upload, or drop a file on the area.
3. Wait for the transfer to finish.

Under the hood: Rexora asks the API for a short-lived signed URL, the browser uploads straight to storage, then Rexora registers the asset. The API never proxies the file.

## 3. Limits

| Item | Limit |
|---|---|
| Video formats | MP4, MOV, WebM, M4V |
| Image formats | JPG, PNG, WebP |
| Audio formats | WAV, MP3, M4A, OGG, WebM |
| Clip size in the clipper | 500 MB |
| Batch | Several files at once are queued |

## 4. Organise with folders

Create a folder per campaign or client. Folders are hierarchical. A file belongs to one folder.

## 5. Preview and open

Click an asset to preview it. The preview uses a fresh signed URL; if it has expired, the app requests a new one. A broken image usually means the bucket policy denies the path, not that the file is missing.

## 6. Use an asset in a post

Open **Content Studio**, press attach, and pick from the library. You can also drop a new file directly in the composer.

## 7. Save an export from the studio

After rendering a clip or exporting audio, press **Save to Media Library**. The file appears in the library and is ready to attach.

If you only press download, the file stays on your computer and never reaches Rexora.

## 8. Delete

Deleting an asset removes the record and the stored object. Posts that used it keep their text but lose the media reference. The platform copies already published are unaffected.

## 9. Storage and privacy

- The bucket is private. There is no public URL.
- Access is through short-lived signed URLs.
- Object policies limit a workspace to its own paths.
- Deleting a workspace deletes its objects.

## 10. Common problems

| Problem | Cause | Fix |
|---|---|---|
| Upload stops at 100% with an error | Signed URL expired | Retry from the library |
| File rejected | Wrong type or too large | Convert, or split the clip |
| Preview is blank | Expired URL or denied policy | Reopen the asset; check the bucket policy |
| Duplicate entries | Uploaded twice | Delete one |

## 11. Good habits

- Name files clearly before upload.
- Delete failed uploads.
- Keep originals outside Rexora for anything you cannot re-create.
