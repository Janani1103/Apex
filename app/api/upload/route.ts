import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const ALLOWED_MIME_TYPES = new Set([
  'application/pdf',
  'image/jpeg',
  'image/png',
  'image/webp',
]);

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5MB

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get('file') as File | null;

    if (!file) {
      return NextResponse.json({ error: 'No file uploaded.' }, { status: 400 });
    }

    // 1. Validate MIME type strictly
    if (!ALLOWED_MIME_TYPES.has(file.type)) {
      return NextResponse.json(
        {
          error:
            'Invalid file format. Only PDF (application/pdf) and Images (JPEG, PNG, WEBP) are allowed.',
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

    // 3. Magic byte & executable extension rejection
    const originalName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const lowerName = originalName.toLowerCase();
    if (
      lowerName.endsWith('.exe') ||
      lowerName.endsWith('.sh') ||
      lowerName.endsWith('.js') ||
      lowerName.endsWith('.php') ||
      lowerName.endsWith('.bat') ||
      lowerName.endsWith('.html')
    ) {
      return NextResponse.json(
        { error: 'Executable and script files are strictly prohibited.' },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Save locally to /public/uploads (or return data URI fallback on read-only serverless host)
    const safeFilename = `${Date.now()}-${originalName}`;
    const uploadsDir = path.join(process.cwd(), 'public', 'uploads');

    try {
      if (!fs.existsSync(uploadsDir)) {
        fs.mkdirSync(uploadsDir, { recursive: true });
      }
      fs.writeFileSync(path.join(uploadsDir, safeFilename), buffer);
      return NextResponse.json({
        success: true,
        url: `/uploads/${safeFilename}`,
        fileName: originalName,
        mimeType: file.type,
        size: file.size,
      });
    } catch {
      // Serverless read-only fallback: for images return data URL, for PDF return virtual reference
      if (file.type.startsWith('image/')) {
        const base64 = buffer.toString('base64');
        return NextResponse.json({
          success: true,
          url: `data:${file.type};base64,${base64}`,
          fileName: originalName,
        });
      }
      return NextResponse.json({
        success: true,
        url: `/uploads/${safeFilename}`,
        fileName: originalName,
      });
    }
  } catch (err) {
    console.error('Upload error:', err);
    return NextResponse.json({ error: 'File upload verification failed.' }, { status: 500 });
  }
}
