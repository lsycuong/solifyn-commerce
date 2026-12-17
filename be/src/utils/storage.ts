import * as fs from 'fs/promises';
import { join } from 'path';

/**
 * Deletes a file from the local filesystem or Cloudinary given its public URL.
 *
 * @param url The public URL of the file
 */
export async function deleteFileFromUrl(
  url: string | null | undefined,
): Promise<void> {
  if (!url || typeof url !== 'string') return;

  // Case 2: Local filesystem (ONLY targets files within the '/public/uploads/' directory)
  if (!url.includes('/public/uploads/')) {
    return;
  }

  try {
    let relativePath = url;
    if (url.startsWith('http')) {
      try {
        const parsedUrl = new URL(url);
        relativePath = parsedUrl.pathname;
      } catch (e) {
        return;
      }
    }

    const cleanedPath = relativePath.startsWith('/')
      ? relativePath.substring(1)
      : relativePath;
    const absolutePath = join(process.cwd(), cleanedPath);

    await fs.access(absolutePath);
    await fs.unlink(absolutePath);

    console.log(`[Storage] Successfully deleted local file: ${absolutePath}`);
  } catch (error: any) {
    if (error.code === 'ENOENT') {
      return;
    }
    console.error(
      `[Storage] Failed to delete local file at ${url}:`,
      error.message,
    );
  }
}
