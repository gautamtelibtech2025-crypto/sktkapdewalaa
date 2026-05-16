import { Module } from '@nestjs/common';
import { Controller, Get, Post, Patch, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Public } from '../common/decorators/public.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import slugify from 'slugify';

interface CreateCategoryDto {
  name: string;
  description?: string;
  parentId?: string;
  imageUrl?: string;
  icon?: string;
  sortOrder?: number;
  seoTitle?: string;
  seoDesc?: string;
}

interface UpdateCategoryDto {
  name?: string;
  description?: string;
  parentId?: string;
  imageUrl?: string;
  icon?: string;
  sortOrder?: number;
  isActive?: boolean;
  seoTitle?: string;
  seoDesc?: string;
}

@Injectable()
class CategoriesService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    return this.prisma.category.findMany({
      where: { isActive: true },
      include: { 
        children: { where: { isActive: true } }, 
        _count: { select: { products: true } } 
      },
      orderBy: { sortOrder: 'asc' },
    });
  }

  async findOne(slugOrId: string) {
    return this.prisma.category.findFirst({
      where: {
        OR: [{ slug: slugOrId }, { id: slugOrId }],
        isActive: true,
      },
      include: { 
        children: { where: { isActive: true } }, 
        parent: true,
        _count: { select: { products: true } } 
      },
    });
  }

  async create(data: CreateCategoryDto) {
    const slug = await this.generateUniqueSlug(data.name);
    
    return this.prisma.category.create({
      data: {
        name: data.name,
        slug,
        description: data.description,
        parentId: data.parentId,
        imageUrl: data.imageUrl,
        icon: data.icon,
        sortOrder: data.sortOrder ?? 0,
        seoTitle: data.seoTitle || `${data.name} - SKT KAPDEWALA`,
        seoDesc: data.seoDesc || `Shop ${data.name} at SKT KAPDEWALA`,
        isActive: true,
      },
      include: {
        _count: { select: { products: true } }
      },
    });
  }

  async update(id: string, data: UpdateCategoryDto) {
    const updateData: any = { ...data };
    
    // Generate new slug if name changed
    if (data.name) {
      const category = await this.prisma.category.findUnique({ where: { id } });
      if (category && category.name !== data.name) {
        updateData.slug = await this.generateUniqueSlug(data.name);
      }
    }

    return this.prisma.category.update({
      where: { id },
      data: updateData,
      include: {
        _count: { select: { products: true } }
      },
    });
  }

  async remove(id: string) {
    // Soft delete
    return this.prisma.category.update({
      where: { id },
      data: { isActive: false },
    });
  }

  private async generateUniqueSlug(name: string): Promise<string> {
    let slug = slugify(name, { lower: true, strict: true });
    let count = 0;

    while (true) {
      const candidate = count > 0 ? `${slug}-${count}` : slug;
      const existing = await this.prisma.category.findUnique({ where: { slug: candidate } });
      if (!existing) return candidate;
      count++;
    }
  }
}

@Controller('categories')
class CategoriesController {
  constructor(private service: CategoriesService) {}

  @Public() 
  @Get() 
  findAll() { 
    return this.service.findAll(); 
  }

  @Public() 
  @Get(':s') 
  findOne(@Param('s') s: string) { 
    return this.service.findOne(s); 
  }

  @UseGuards(JwtAuthGuard, RolesGuard) 
  @Roles('admin', 'superadmin')
  @Post() 
  create(@Body() b: CreateCategoryDto) { 
    return this.service.create(b); 
  }

  @UseGuards(JwtAuthGuard, RolesGuard) 
  @Roles('admin', 'superadmin')
  @Patch(':id') 
  update(@Param('id') id: string, @Body() b: UpdateCategoryDto) { 
    return this.service.update(id, b); 
  }

  @UseGuards(JwtAuthGuard, RolesGuard) 
  @Roles('admin', 'superadmin')
  @Delete(':id') 
  remove(@Param('id') id: string) { 
    return this.service.remove(id); 
  }
}

@Module({ 
  providers: [CategoriesService], 
  controllers: [CategoriesController], 
  exports: [CategoriesService] 
})
export class CategoriesModule {}
