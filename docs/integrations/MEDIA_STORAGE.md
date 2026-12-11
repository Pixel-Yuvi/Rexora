# Rexora Media Storage Architecture

## Overview
Rexora utilizes Supabase Storage (S3-compatible object storage) for sovereign asset management, completely bypassing intermediate API server memory to avoid serverless function size bottlenecks.

## Direct-to-Storage Architecture
```
Client Application
   │
   ├─ 1. POST /api/v1/media/upload-url (MIME & file size validated by Express)
   │
   ├─ 2. Server generates presigned PUT URL with 300s TTL
   │
   ├─ 3. Client uploads binary directly to Supabase Storage Bucket ('rexora-media')
   │
   └─ 4. POST /api/v1/media/confirm (Persists metadata to public.media_assets)
```

## Storage Path Convention
All assets are strictly isolated by workspace and folder:
`workspaces/{workspace_id}/{folder_id || 'root'}/{asset_uuid}.{extension}`

## File Validation Constraints
- **Images**: JPEG, PNG, WebP — Max size: **50 MB**
- **Videos**: MP4, QuickTime (MOV) — Max size: **500 MB**
- **Documents**: PDF — Max size: **20 MB**
- Executable files (`.exe`, `.sh`, `.bat`, `.bin`) are rejected at the API boundary with HTTP 400 Problem Details.
