import {
  Controller, Post, Delete, Patch, Param, Body, Get,
  UseGuards, UseInterceptors, UploadedFile,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { MediaService } from './media.service';
import { memoryStorage } from 'multer';

const MULTER_OPTIONS = {
  storage: memoryStorage(),
  limits: { fileSize: 20 * 1024 * 1024 }, // 20MB
};

@ApiTags('media')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin', 'superadmin', 'store_manager')
@Controller('media')
export class MediaController {
  constructor(private mediaService: MediaService) {}

  @Post('products/:productId/images')
  @UseInterceptors(FileInterceptor('file', MULTER_OPTIONS))
  async uploadImage(
    @Param('productId') productId: string,
    @UploadedFile() file: Express.Multer.File,
    @Body() body: { variantId?: string; altText?: string; sortOrder?: string },
  ) {
    return this.mediaService.uploadImage(file, productId, body.variantId, {
      altText: body.altText,
      sortOrder: body.sortOrder ? Number(body.sortOrder) : 0,
    });
  }

  @Post('products/:productId/video')
  @UseInterceptors(FileInterceptor('file', MULTER_OPTIONS))
  async uploadVideo(
    @Param('productId') productId: string,
    @UploadedFile() file: Express.Multer.File,
  ) {
    return this.mediaService.uploadVideo(file, productId);
  }

  @Post('categories/image')
  @UseInterceptors(FileInterceptor('file', MULTER_OPTIONS))
  async uploadCategoryImage(@UploadedFile() file: Express.Multer.File) {
    return this.mediaService.uploadCategoryImage(file);
  }

  @Post('banners/image')
  @UseInterceptors(FileInterceptor('file', MULTER_OPTIONS))
  async uploadBannerImage(@UploadedFile() file: Express.Multer.File) {
    return this.mediaService.uploadBannerImage(file);
  }

  @Delete(':mediaId')
  async deleteMedia(@Param('mediaId') mediaId: string) {
    return this.mediaService.deleteMedia(mediaId);
  }

  @Patch('products/:productId/reorder')
  async reorderMedia(
    @Param('productId') productId: string,
    @Body() body: { mediaIds: string[] },
  ) {
    return this.mediaService.reorderMedia(productId, body.mediaIds);
  }
}
