import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getHello(): string {
    return 'Coupon and promo code subscription service, and adding some features on the website.';
  }
}
