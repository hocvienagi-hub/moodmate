import type { JournalEntry } from '../types/moodmate';
import { getAccessToken } from './googleAuth';
import {
  buildDriveAudioQuery,
  formatJournalAsTextDocument,
  type MoodMateBackupPayload,
} from './googleDriveHelpers';

const DRIVE_API = 'https://www.googleapis.com/drive/v3';
const DRIVE_UPLOAD_API = 'https://www.googleapis.com/upload/drive/v3';
const MOODMATE_FOLDER_NAME = 'MoodMate – Góc Riêng Tư';
const BACKUP_FILE_NAME = 'moodmate-backup.json';

export interface DriveFileItem {
  id: string;
  name: string;
  mimeType: string;
  size?: string;
  modifiedTime?: string;
  webViewLink?: string;
}

export class DriveAuthExpiredError extends Error {
  constructor(message = 'Phiên kết nối Google Drive đã hết hạn. Vui lòng đăng nhập lại bằng Google.') {
    super(message);
    this.name = 'DriveAuthExpiredError';
  }
}

async function requireToken(): Promise<string> {
  const token = await getAccessToken();
  if (!token) {
    throw new DriveAuthExpiredError();
  }
  return token;
}

async function driveFetch(url: string, init: RequestInit = {}): Promise<Response> {
  const token = await requireToken();
  const headers = new Headers(init.headers);
  headers.set('Authorization', `Bearer ${token}`);

  const response = await fetch(url, { ...init, headers });
  if (response.status === 401) {
    throw new DriveAuthExpiredError();
  }
  if (!response.ok) {
    let detail = `Lỗi Google Drive (${response.status})`;
    try {
      const errJson = (await response.json()) as { error?: { message?: string } };
      if (errJson.error?.message) {
        detail = errJson.error.message;
      }
    } catch {
      // ignore json parse failure
    }
    throw new Error(detail);
  }
  return response;
}

export async function findOrCreateMoodMateFolder(): Promise<string> {
  const q = `name = '${MOODMATE_FOLDER_NAME}' and mimeType = 'application/vnd.google-apps.folder' and trashed = false`;
  const listRes = await driveFetch(
    `${DRIVE_API}/files?q=${encodeURIComponent(q)}&fields=files(id,name)&pageSize=5`
  );
  const data = (await listRes.json()) as { files?: DriveFileItem[] };
  if (data.files && data.files.length > 0) {
    return data.files[0].id;
  }

  const createRes = await driveFetch(`${DRIVE_API}/files`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: MOODMATE_FOLDER_NAME,
      mimeType: 'application/vnd.google-apps.folder',
    }),
  });
  const created = (await createRes.json()) as { id: string };
  return created.id;
}

export async function listMoodMateDriveFiles(): Promise<DriveFileItem[]> {
  const folderId = await findOrCreateMoodMateFolder();
  const q = `'${folderId}' in parents and trashed = false`;
  const res = await driveFetch(
    `${DRIVE_API}/files?q=${encodeURIComponent(q)}&fields=files(id,name,mimeType,size,modifiedTime,webViewLink)&orderBy=modifiedTime desc&pageSize=25`
  );
  const data = (await res.json()) as { files?: DriveFileItem[] };
  return data.files ?? [];
}

export async function saveMoodMateBackupToDrive(
  payload: MoodMateBackupPayload,
  existingFileId?: string
): Promise<DriveFileItem> {
  const folderId = await findOrCreateMoodMateFolder();
  const jsonContent = JSON.stringify(payload, null, 2);

  if (existingFileId) {
    const res = await driveFetch(
      `${DRIVE_UPLOAD_API}/files/${encodeURIComponent(existingFileId)}?uploadType=media&fields=id,name,mimeType,size,modifiedTime,webViewLink`,
      {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: jsonContent,
      }
    );
    return (await res.json()) as DriveFileItem;
  }

  const boundary = `moodmate_boundary_${Date.now()}`;
  const metadata = {
    name: BACKUP_FILE_NAME,
    mimeType: 'application/json',
    parents: [folderId],
  };

  const multipartBody =
    `--${boundary}\r\n` +
    `Content-Type: application/json; charset=UTF-8\r\n\r\n` +
    `${JSON.stringify(metadata)}\r\n` +
    `--${boundary}\r\n` +
    `Content-Type: application/json; charset=UTF-8\r\n\r\n` +
    `${jsonContent}\r\n` +
    `--${boundary}--`;

  const res = await driveFetch(
    `${DRIVE_UPLOAD_API}/files?uploadType=multipart&fields=id,name,mimeType,size,modifiedTime,webViewLink`,
    {
      method: 'POST',
      headers: { 'Content-Type': `multipart/related; boundary=${boundary}` },
      body: multipartBody,
    }
  );
  return (await res.json()) as DriveFileItem;
}

export async function exportJournalEntryToDrive(entry: JournalEntry): Promise<DriveFileItem> {
  const folderId = await findOrCreateMoodMateFolder();
  const safeSlug = entry.title
    .trim()
    .replace(/[\\/:*?"<>|]/g, '')
    .slice(0, 60) || 'Nhat-ky-MoodMate';
  const datePart = new Date(entry.createdAt).toISOString().slice(0, 10);
  const fileName = `${datePart} - ${safeSlug}.txt`;
  const textBody = formatJournalAsTextDocument(entry);

  const boundary = `moodmate_journal_${Date.now()}`;
  const metadata = {
    name: fileName,
    mimeType: 'text/plain',
    parents: [folderId],
  };

  const multipartBody =
    `--${boundary}\r\n` +
    `Content-Type: application/json; charset=UTF-8\r\n\r\n` +
    `${JSON.stringify(metadata)}\r\n` +
    `--${boundary}\r\n` +
    `Content-Type: text/plain; charset=UTF-8\r\n\r\n` +
    `${textBody}\r\n` +
    `--${boundary}--`;

  const res = await driveFetch(
    `${DRIVE_UPLOAD_API}/files?uploadType=multipart&fields=id,name,mimeType,size,modifiedTime,webViewLink`,
    {
      method: 'POST',
      headers: { 'Content-Type': `multipart/related; boundary=${boundary}` },
      body: multipartBody,
    }
  );
  return (await res.json()) as DriveFileItem;
}

export async function downloadDriveJsonFile(fileId: string): Promise<unknown> {
  const res = await driveFetch(`${DRIVE_API}/files/${encodeURIComponent(fileId)}?alt=media`);
  return await res.json();
}

export async function deleteDriveFile(fileId: string): Promise<void> {
  await driveFetch(`${DRIVE_API}/files/${encodeURIComponent(fileId)}`, {
    method: 'DELETE',
  });
}

export async function listDriveAudioFiles(searchTerm = ''): Promise<DriveFileItem[]> {
  const q = buildDriveAudioQuery(searchTerm);
  const res = await driveFetch(
    `${DRIVE_API}/files?q=${encodeURIComponent(q)}&fields=files(id,name,mimeType,size,modifiedTime)&orderBy=modifiedTime desc&pageSize=20`
  );
  const data = (await res.json()) as { files?: DriveFileItem[] };
  return data.files ?? [];
}

export async function downloadDriveAudioBlob(fileId: string): Promise<Blob> {
  const res = await driveFetch(`${DRIVE_API}/files/${encodeURIComponent(fileId)}?alt=media`);
  return await res.blob();
}

export { BACKUP_FILE_NAME, MOODMATE_FOLDER_NAME };
