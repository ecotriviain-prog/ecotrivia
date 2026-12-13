import { Controller, Get, Ip, Param, Query } from '@nestjs/common';
import { TryLimiter } from '../coupons/try-limiter';
import { PinParamDto, ReverseGeoQueryDto } from './geo.dto';
import { GeoService } from './geo.service';

/** The storefront's "Delivering to" line: an address for the phone's location, or a town for a PIN code. */
@Controller('geo')
export class GeoController {
  /** 20 lookups an hour per address: plenty for a shopper, not enough to use us as a free geocoder. */
  private readonly limiter = new TryLimiter(20, 60 * 60_000);

  constructor(private readonly geo: GeoService) {}

  @Get('reverse')
  reverse(@Query() q: ReverseGeoQueryDto, @Ip() ip: string) {
    this.limiter.take(ip);
    return this.geo.reverse(q.lat, q.lng);
  }

  @Get('pin/:pin')
  pin(@Param() p: PinParamDto, @Ip() ip: string) {
    this.limiter.take(ip);
    return this.geo.pin(p.pin);
  }
}
