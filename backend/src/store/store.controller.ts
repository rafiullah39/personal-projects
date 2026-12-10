import { BadRequestException, Body, Controller, Delete, Get, Headers, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { StaffGuard } from '../restaurant/staff.guard';
import { StoreAddCartDto, StoreCategoryDto, StoreCheckoutDto, StoreInventoryDto, StoreOrderStatusDto, StoreProductDto, StoreProductsQueryDto, StoreUpdateCartDto } from './store.dto';
import { SetMetadata } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { Res, UploadedFile, UseInterceptors } from '@nestjs/common';
import { Response } from 'express';
import { StoreService } from './store.service';

const tokenHeader = (value: string | undefined) => { if (!value || !/^[a-f0-9]{64}$/i.test(value)) throw new BadRequestException('Provide a valid cart token.'); return value.toLowerCase(); };
@Controller('store')
export class StoreController {
  constructor(private readonly store: StoreService) {}
  @Get('products') products(@Query() input: StoreProductsQueryDto) { return this.store.products(input); }
  @Get('categories') categories() { return this.store.categories(); }
  @Get('products/:slug') detail(@Param('slug') slug: string) { return this.store.detail(slug); }
  @Get('products/:productId/images/:imageId/file')
  async image(@Param('productId') productId: string, @Param('imageId') imageId: string, @Res() response: Response) { const file = await this.store.publicImage(productId, imageId); response.setHeader('Content-Type', file.mimeType); response.setHeader('Cache-Control', 'public, max-age=86400, immutable'); response.send(file.bytes); }
  @Get('cart') cart(@Headers('x-cart-token') token: string) { return this.store.cart(tokenHeader(token)); }
  @Post('cart') add(@Headers('x-cart-token') token: string, @Body() input: StoreAddCartDto) { return this.store.addItem(tokenHeader(token), input.productId, input.quantity); }
  @Patch('cart/items/:productId') quantity(@Headers('x-cart-token') token: string, @Param('productId') productId: string, @Body() input: StoreUpdateCartDto) { return this.store.setQuantity(tokenHeader(token), productId, input.quantity); }
  @Delete('cart/items/:productId') remove(@Headers('x-cart-token') token: string, @Param('productId') productId: string) { return this.store.removeItem(tokenHeader(token), productId); }
  @Post('checkout')
  @Throttle({ default: { ttl: 60000, limit: 5 } })
  checkout(@Headers('x-cart-token') token: string, @Body() input: StoreCheckoutDto) { return this.store.checkout(tokenHeader(token), input); }
}

@Controller('store/admin')
@UseGuards(StaffGuard)
@SetMetadata('staffRoles', ['ADMIN'])
export class StoreAdminController {
  constructor(private readonly store: StoreService) {}
  @Get('products') products() { return this.store.staffProducts(); }
  @Post('categories') category(@Body() input: StoreCategoryDto) { return this.store.createCategory(input); }
  @Post('products') product(@Body() input: StoreProductDto) { return this.store.createProduct(input); }
  @Post('products/:id/images')
  @UseInterceptors(FileInterceptor('image', { limits: { fileSize: 8 * 1024 * 1024 }, storage: require('multer').memoryStorage() }))
  image(@Param('id') id: string, @UploadedFile() file: Express.Multer.File, @Body('alt') alt: string) { return this.store.uploadImage(id, file, alt); }
  @Delete('products/:id/images/:imageId') removeImage(@Param('id') id: string, @Param('imageId') imageId: string) { return this.store.deleteImage(id, imageId); }
  @Patch('products/:id/inventory') inventory(@Param('id') id: string, @Body() input: StoreInventoryDto) { return this.store.setInventory(id, input.stockQuantity); }
  @Get('orders') orders() { return this.store.staffOrders(); }
  @Patch('orders/:id/status') orderStatus(@Param('id') id: string, @Body() input: StoreOrderStatusDto) { return this.store.setOrderStatus(id, input.status); }
}
