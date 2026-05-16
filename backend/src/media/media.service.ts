import { Injectable, BadRequestException, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service';
import { v2 as cloudinary } from 'cloudinary';
import { hasValidCredentials } from '../common/utils/optional-service.util';
import * as fs from 'fs';
import * as path from 'path';
import { promisify } from 'util';

const writeFile = promisify(fs.writeFile);
const mkdir = promisify(fs.mkdir);
const unlink = promisify(fs.unlink);

@Injectable()
export class MediaService {
  private readonly logger = new Logger(MediaService.name);
  private readonly cloudinaryEnabled: boolean;
  private readonly useLocalStorage: boolean;
  private readonly uploadsDir: string;
  private readonly baseUrl: string;

  constructor(
    private prisma: PrismaService,
    private config: ConfigService,
  ) {
    const cloudName = config.get<string>('cloudinary.cloudName');
    const apiKey = config.get<string>('cloudinary.apiKey');
    const apiSecret = config.get<string>('cloudinary.apiSecret');

    this.cloudinaryEnabled = hasValidCredentials([cloudName, apiKey, apiSecret]);
    this.useLocalStorage = !this.cloudinaryEnabled;
    
    if (this.cloudinaryEnabled) {
      cloudinary.config({
        cloud_name: cloudName,
        api_key: apiKey,
        api_secret: apiSecret,
      });
      this.logger.log('Cloudinary enabled');
    } else {
      this.logger.warn('Cloudinary disabled: using local storage');
    }

    // Setup local storage
    this.uploadsDir = path.join(process.cwd(), 'uploads');
    this.baseUrl = config.get<string>('app.url') || 'http://localhost:4000';
    this.ensureUploadsDirExists();
  }

  private async ensureUploadsDirExists() {
    const dirs = [
      this.uploadsDir,
      path.join(this.uploadsDir, 'products'),
      path.join(this.uploadsDir, 'banners'),
      path.join(this.uploadsDir, 'categories'),
    ];

    for (const dir of dirs) {
      try {
        await mkdir(dir, { recursive: true });
      } catch (error) {
        if (error.code !== 'EEXIST') {
          this.logger.error(`Failed to create directory ${dir}:`, error);
        }
      }
    }
  }

  async uploadImage(
    file: Express.Multer.File,
    productId: string,
    variantId?: string,
    options?: { altText?: string; sortOrder?: number },
  ) {
    if (!file) throw new BadRequestException('No file provided');
    if (file.size > 20 * 1024 * 1024) throw new BadRequestException('Image too large (max 20MB)');

    const allowedMimeTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!allowedMimeTypes.includes(file.mimetype)) {
      throw new BadRequestException('Invalid image type. Allowed: jpg, jpeg, png, webp');
    }

    let url: string;
    let publicId: string | null = null;
    let width: number | undefined;
    let height: number | undefined;

    if (this.useLocalStorage) {
      // Local storage
      const filename = `${Date.now()}-${file.originalname.replace(/[^a-zA-Z0-9.-]/g, '_')}`;
      const filepath = path.join(this.uploadsDir, 'products', filename);
      
      await writeFile(filepath, file.buffer);
      url = `${this.baseUrl}/uploads/products/${filename}`;
      
      this.logger.log(`Saved image locally: ${filepath}`);
    } else {
      // Cloudinary
      const result = await new Promise<any>((resolve, reject) => {
        cloudinary.uploader.upload_stream(
          {
            folder: `skt-kapdewala/products/${productId}`,
            transformation: [
              { quality: 'auto', fetch_format: 'webp' },
              { width: 1200, height: 1600, crop: 'limit' },
            ],
          },
          (error, result) => {
            if (error) reject(error);
            else resolve(result);
          },
        ).end(file.buffer);
      });

      url = result.secure_url;
      publicId = result.public_id;
      width = result.width;
      height = result.height;
    }

    // Save to DB
    const media = await this.prisma.productMedia.create({
      data: {
        productId,
        variantId,
        url,
        publicId,
        type: 'image',
        altText: options?.altText,
        sortOrder: options?.sortOrder ?? 0,
        width,
        height,
        sizeBytes: BigInt(file.size),
      },
    });

    return media;
  }

  async uploadVideo(file: Express.Multer.File, productId: string) {
    if (!file) throw new BadRequestException('No file provided');
    if (file.size > 20 * 1024 * 1024) throw new BadRequestException('Video too large (max 20MB)');

    const allowedMimeTypes = ['video/mp4', 'video/webm'];
    if (!allowedMimeTypes.includes(file.mimetype)) {
      throw new BadRequestException('Invalid video type. Allowed: mp4, webm');
    }

    let url: string;
    let publicId: string | null = null;

    if (this.useLocalStorage) {
      const filename = `${Date.now()}-${file.originalname.replace(/[^a-zA-Z0-9.-]/g, '_')}`;
      const filepath = path.join(this.uploadsDir, 'products', filename);
      
      await writeFile(filepath, file.buffer);
      url = `${this.baseUrl}/uploads/products/${filename}`;
      
      this.logger.log(`Saved video locally: ${filepath}`);
    } else {
      const result = await new Promise<any>((resolve, reject) => {
        cloudinary.uploader.upload_stream(
          {
            folder: `skt-kapdewala/videos/${productId}`,
            resource_type: 'video',
            transformation: [{ quality: 'auto' }, { width: 1080, crop: 'limit' }],
          },
          (error, result) => {
            if (error) reject(error);
            else resolve(result);
          },
        ).end(file.buffer);
      });

      url = result.secure_url;
      publicId = result.public_id;
    }

    const media = await this.prisma.productMedia.create({
      data: {
        productId,
        url,
        publicId,
        type: 'video',
        sizeBytes: BigInt(file.size),
      },
    });

    return media;
  }

  async uploadCategoryImage(file: Express.Multer.File) {
    if (!file) throw new BadRequestException('No file provided');
    if (file.size > 20 * 1024 * 1024) throw new BadRequestException('Image too large (max 20MB)');

    const allowedMimeTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!allowedMimeTypes.includes(file.mimetype)) {
      throw new BadRequestException('Invalid image type');
    }

    let url: string;

    if (this.useLocalStorage) {
      const filename = `${Date.now()}-${file.originalname.replace(/[^a-zA-Z0-9.-]/g, '_')}`;
      const filepath = path.join(this.uploadsDir, 'categories', filename);
      
      await writeFile(filepath, file.buffer);
      url = `${this.baseUrl}/uploads/categories/${filename}`;
    } else {
      const result = await new Promise<any>((resolve, reject) => {
        cloudinary.uploader.upload_stream(
          {
            folder: 'skt-kapdewala/categories',
            transformation: [
              { quality: 'auto', fetch_format: 'webp' },
              { width: 600, height: 600, crop: 'fill', gravity: 'center' },
            ],
          },
          (error, result) => {
            if (error) reject(error);
            else resolve(result);
          },
        ).end(file.buffer);
      });

      url = result.secure_url;
    }

    return { url };
  }

  async uploadBannerImage(file: Express.Multer.File) {
    if (!file) throw new BadRequestException('No file provided');

    let url: string;
    let mobileUrl: string | undefined;

    if (this.useLocalStorage) {
      const filename = `${Date.now()}-${file.originalname.replace(/[^a-zA-Z0-9.-]/g, '_')}`;
      const filepath = path.join(this.uploadsDir, 'banners', filename);
      
      await writeFile(filepath, file.buffer);
      url = `${this.baseUrl}/uploads/banners/${filename}`;
      mobileUrl = url; // Same for local
    } else {
      const result = await new Promise<any>((resolve, reject) => {
        cloudinary.uploader.upload_stream(
          {
            folder: 'skt-kapdewala/banners',
            transformation: [
              { quality: 'auto', fetch_format: 'webp' },
              { width: 1920, height: 800, crop: 'fill', gravity: 'center' },
            ],
            eager: [
              { width: 768, height: 600, crop: 'fill', gravity: 'center' },
            ],
          },
          (error, result) => {
            if (error) reject(error);
            else resolve(result);
          },
        ).end(file.buffer);
      });

      url = result.secure_url;
      mobileUrl = result.eager?.[0]?.secure_url;
    }

    return { url, mobileUrl, publicId: null };
  }

  async deleteMedia(mediaId: string) {
    const media = await this.prisma.productMedia.findUnique({ where: { id: mediaId } });
    if (!media) throw new BadRequestException('Media not found');

    // Delete from storage
    if (this.useLocalStorage && media.url) {
      try {
        const filename = media.url.split('/').pop();
        const filepath = path.join(this.uploadsDir, 'products', filename!);
        await unlink(filepath);
      } catch (error) {
        this.logger.warn(`Failed to delete local file: ${error.message}`);
      }
    } else if (media.publicId && this.cloudinaryEnabled) {
      await cloudinary.uploader.destroy(media.publicId, {
        resource_type: media.type === 'video' ? 'video' : 'image',
      });
    }

    await this.prisma.productMedia.delete({ where: { id: mediaId } });
    return { success: true };
  }

  async reorderMedia(productId: string, mediaIds: string[]) {
    await Promise.all(
      mediaIds.map((id, index) =>
        this.prisma.productMedia.update({
          where: { id },
          data: { sortOrder: index },
        }),
      ),
    );
    return { success: true };
  }
}
