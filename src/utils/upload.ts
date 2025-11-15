import path from 'path';
import fs from 'fs';
import Busboy from 'busboy';
import type { FileInfo } from 'busboy';

function ensureDir(dir: string) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

function uniqueName(original: string) {
  const ext = path.extname(original);
  const base = path.basename(original, ext).replace(/[^a-z0-9_-]+/gi, '_');
  return `${base}_${Date.now()}${ext}`;
}

type UploadOptions = {
  fieldName: string;
  multiple?: boolean;
  maxFiles?: number;
  maxFileSizeBytes?: number;
};

export function imageUploadMW(dest: string, opts: UploadOptions) {
  const dir = path.resolve(dest);
  ensureDir(dir);
  const field = opts.fieldName;
  const maxFiles = opts.maxFiles ?? (opts.multiple ? 10 : 1);
  const maxFileSize = opts.maxFileSizeBytes ?? 5 * 1024 * 1024;

  return function (req: any, res: any, next: any) {
    if (!req.headers['content-type'] || !req.headers['content-type'].includes('multipart/form-data')) {
      return next();
    }
    const bb = Busboy({ headers: req.headers, limits: { files: maxFiles, fileSize: maxFileSize } });
    const files: any[] = [];
    const fields: Record<string, any> = {};

    bb.on('file', (name: string, file: NodeJS.ReadableStream, info: FileInfo) => {
      const { filename, mimeType } = info;
      if (name !== field) {
        file.resume();
        return;
      }
      if (!/^image\/(png|jpe?g|gif|webp)$/i.test(mimeType)) {
        file.resume();
        return;
      }
      const outName = uniqueName(filename);
      const saveTo = path.join(dir, outName);
      const ws = fs.createWriteStream(saveTo);
      let size = 0;
      file.on('data', (d: Buffer) => (size += d.length));
      file.pipe(ws);
      ws.on('close', () => {
        files.push({ path: saveTo, originalname: filename, mimetype: mimeType, size });
      });
    });

    bb.on('field', (name: string, val: string) => {
      fields[name] = val;
    });

    bb.on('close', () => {
      req.body = { ...(req.body || {}), ...fields };
      if (opts.multiple) req.files = files;
      else req.file = files[0];
      next();
    });

    req.pipe(bb);
  };
}

export function attachmentUploadMW(dest: string, opts: UploadOptions) {
  const dir = path.resolve(dest);
  ensureDir(dir);
  const field = opts.fieldName;
  const maxFiles = opts.maxFiles ?? 10;
  const maxFileSize = opts.maxFileSizeBytes ?? 10 * 1024 * 1024;
  const allowed = [
    /^image\//i,
    /pdf$/i,
    /msword$/i,
    /vnd\.openxmlformats-officedocument\.wordprocessingml\.document$/i,
    /vnd\.ms-excel$/i,
    /vnd\.openxmlformats-officedocument\.spreadsheetml\.sheet$/i
  ];

  return function (req: any, res: any, next: any) {
    if (!req.headers['content-type'] || !req.headers['content-type'].includes('multipart/form-data')) {
      return next();
    }
    const bb = Busboy({ headers: req.headers, limits: { files: maxFiles, fileSize: maxFileSize } });
    const files: any[] = [];
    const fields: Record<string, any> = {};

    bb.on('file', (name, file, info) => {
      const { filename, mimeType } = info as any;
      if (name !== field) {
        file.resume();
        return;
      }
      if (!allowed.some((re) => re.test(mimeType))) {
        file.resume();
        return;
      }
      const outName = uniqueName(filename);
      const saveTo = path.join(dir, outName);
      const ws = fs.createWriteStream(saveTo);
      let size = 0;
      file.on('data', (d: Buffer) => (size += d.length));
      file.pipe(ws);
      ws.on('close', () => {
        files.push({ path: saveTo, originalname: filename, mimetype: mimeType, size });
      });
    });

    bb.on('field', (name, val) => {
      fields[name] = val;
    });

    bb.on('close', () => {
      req.body = { ...(req.body || {}), ...fields };
      req.files = files;
      next();
    });

    req.pipe(bb);
  };
}

export function removeFileSafe(filePath?: string | null) {
  if (!filePath) return;
  try {
    const abs = path.isAbsolute(filePath) ? filePath : path.resolve(filePath);
    if (fs.existsSync(abs)) fs.unlinkSync(abs);
  } catch {}
}
