import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { getClientIp } from '@/lib/auth';
import { checkDistributedRateLimit } from '@/lib/rateLimit';
import {
  PRIVATE_UPLOADS_DIR,
  verifyFileMagicBytes,
} from '@/lib/fileSecurity';

const ALLOWED_MIME_TYPES = new Set([
  'application/pdf',
  'image/jpeg',
  'image/png',
  'image/webp',
]);

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5MB

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const rate = await checkDistributedRateLimit(`upload:${ip}`, 15, 15 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        {
          error: `Upload limit reached. Please wait ${Math.ceil(
            rate.retryAfterSeconds / 60
          )} minutes before uploading more files.`,
        },
        { status: 429 }
      );
    }

    const formData = await req.formData();
    const file = formData.get('file') as File | null;
    const purpose = String(formData.get('purpose') || 'private-doc');

    if (!file) {
      return NextResponse.json({ error: 'No file uploaded.' }, { status: 400 });
    }

    // 1. Validate MIME type strictly
    if (!ALLOWED_MIME_TYPES.has(file.type)) {
      return NextResponse.json(
        {
          error:
            'Invalid or corrupted file format. Please upload a genuine PDF, JPG, PNG, or WEBP file.',
        },
        { status: 400 }
      );
    }

    // 2. Validate size (Max 5MB)
    if (file.size > MAX_FILE_SIZE_BYTES) {
      return NextResponse.json(
        { error: 'File size exceeds the maximum 5MB security limit.' },
        { status: 400 }
      );
    }

    // 3. Executable extension rejection
    const originalName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const lowerName = originalName.toLowerCase();
    if (
      lowerName.endsWith('.exe') ||
      lowerName.endsWith('.sh') ||
      lowerName.endsWith('.js') ||
      lowerName.endsWith('.php') ||
      lowerName.endsWith('.bat') ||
      lowerName.endsWith('.html') ||
      lowerName.endsWith('.svg')
    ) {
      return NextResponse.json(
        { error: 'Executable and script files are strictly prohibited.' },
        { status: 400 }
      );
    }

    // 4. True Binary Magic-Byte Header Verification
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    if (!verifyFileMagicBytes(buffer, file.type)) {
      return NextResponse.json(
        {
          error:
            'Invalid or corrupted file format. Please upload a genuine PDF, JPG, PNG, or WEBP file.',
        },
        { status: 400 }
      );
    }

    const safeFilename = `${Date.now()}-${originalName}`;

    // Public candidate portrait photos (if explicitly marked purpose=public-photo and image/*) can render on cards;
    // ALL sensitive documents (CVs, Passports, NICs) are stored strictly in PRIVATE_UPLOADS_DIR (never in /public/uploads/)!
    if (purpose === 'public-photo' && file.type.startsWith('image/')) {
      const publicPhotosDir = path.join(process.cwd(), 'public', 'uploads', 'photos');
      try {
        if (!fs.existsSync(publicPhotosDir)) {
          fs.mkdirSync(publicPhotosDir, { recursive: true });
        }
        fs.writeFileSync(path.join(publicPhotosDir, safeFilename), buffer);
        return NextResponse.json({
          success: true,
          url: `/uploads/photos/${safeFilename}`,
          fileName: originalName,
          mimeType: file.type,
          size: file.size,
        });
      } catch {
        const base64 = buffer.toString('base64');
        return NextResponse.json({
          success: true,
          url: `data:${file.type};base64,${base64}`,
          fileName: originalName,
        });
      }
    }

    try {
      if (!fs.existsSync(PRIVATE_UPLOADS_DIR)) {
        fs.mkdirSync(PRIVATE_UPLOADS_DIR, { recursive: true });
      }
      fs.writeFileSync(path.join(PRIVATE_UPLOADS_DIR, safeFilename), buffer);
    } catch {
      // Serverless read-only filesystem fallback
      if (file.type.startsWith('image/')) {
        const base64 = buffer.toString('base64');
        return NextResponse.json({
          success: true,
          url: `data:${file.type};base64,${base64}`,
          fileName: originalName,
        });
      }
    }

    return NextResponse.json({
      success: true,
      url: `/api/files/${safeFilename}`,
      privateFile: safeFilename,
      fileName: originalName,
      mimeType: file.type,
      size: file.size,
    });
  } catch (err) {
    console.error('Upload error:', err);
    return NextResponse.json(
      { error: 'File upload verification failed.' },
      { status: 500 }
    );
  }
}
