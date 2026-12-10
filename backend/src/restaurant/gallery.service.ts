import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { mkdir, readFile, unlink, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { PrismaService } from '../prisma.service';

const uploadDir = resolve(process.env.RESTAURANT_UPLOAD_DIR ?? resolve(__dirname, '../../../uploads/restaurant'));

function imageType(buffer: Buffer): { extension: string; mimeType: string } | null {
  if (buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) return { extension: 'png', mimeType: 'image/png' };
  if (buffer.subarray(0, 3).equals(Buffer.from([255, 216, 255]))) return { extension: 'jpg', mimeType: 'image/jpeg' };
  if (buffer.subarray(0, 4).toString() === 'RIFF' && buffer.subarray(8, 12).toString() === 'WEBP') return { extension: 'webp', mimeType: 'image/webp' };
  return null;
}

@Injectable()
export class GalleryService {
  constructor(private readonly db: PrismaService) {}

  listPublic() {
    return this.db.galleryImage.findMany({ where: { visible: true }, select: { id: true, alt: true }, orderBy: { createdAt: 'desc' }, take: 100 });
  }
  listStaff() { return this.db.galleryImage.findMany({ orderBy: { createdAt: 'desc' }, take: 100 }); }

  async upload(file: Express.Multer.File | undefined, alt: string | undefined) {
    if (!file || !file.buffer) throw new BadRequestException('Choose an image.');
    if (file.size > 5 * 1024 * 1024) throw new BadRequestException('Image must be 5 MB or smaller.');
    if (!alt || alt.trim().length < 3 || alt.trim().length > 160) throw new BadRequestException('Describe the image in 3–160 characters.');
    const type = imageType(file.buffer);
    if (!type) throw new BadRequestException('Only PNG, JPEG, and WebP images are supported.');
    await mkdir(uploadDir, { recursive: true });
    const fileName = `${randomUUID()}.${type.extension}`;
    await writeFile(resolve(uploadDir, fileName), file.buffer, { flag: 'wx' });
    try { return await this.db.galleryImage.create({ data: { fileName, mimeType: type.mimeType, alt: alt.trim() } }); }
    catch (error) { await unlink(resolve(uploadDir, fileName)); throw error; }
  }

  async file(id: string) {
    const row = await this.db.galleryImage.findFirst({ where: { id, visible: true } });
    if (!row) throw new NotFoundException('Image not found.');
    try { return { bytes: await readFile(resolve(uploadDir, row.fileName)), mimeType: row.mimeType }; }
    catch { throw new NotFoundException('Image not found.'); }
  }
  setVisible(id: string, visible: boolean) { return this.db.galleryImage.update({ where: { id }, data: { visible } }); }
}
