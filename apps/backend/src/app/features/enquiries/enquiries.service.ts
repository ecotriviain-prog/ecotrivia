import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import {
  AdminEnquiry, BulkPricing, EnquiryLocations, EnquirySource, HomeSectionConfig, Paginated, tierLabel,
} from '@ecotrivia/shared-utility';
import type { CorporateEnquiry, Prisma } from '../../../generated/prisma/client';
import { isUuid } from '../../database/db-utils';
import { PrismaService } from '../../database/prisma.service';
import { AdminEnquiryQueryDto, SaveEnquiryDto, UpdateEnquiryDto } from './dto/enquiry.dto';

const PAGE_SIZE = 20;
type Row = CorporateEnquiry & { product: { id: string; slug: string } | null };

/**
 * Corporate gifting enquiries. Shoppers send them from a bulk-priced product page (a quick quote
 * request or the full call-back form); the team works through them in /admin/enquiries.
 */
@Injectable()
export class EnquiriesService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: SaveEnquiryDto): Promise<{ id: string }> {
    if (dto.source === 'SERVICE') return this.createService(dto);
    const product = await this.prisma.product.findUnique({
      where: { id: dto.productId! },
      select: { id: true, name: true, status: true, bulkPricing: true, variants: { select: { id: true, name: true } } },
    });
    if (!product || product.status !== 'ACTIVE' || !product.bulkPricing) {
      throw new NotFoundException('This product no longer takes bulk orders');
    }
    // The quantity must be one of the product's own bands, so the team sees what the page offered.
    const bands = (product.bulkPricing as unknown as BulkPricing).tiers.map(tierLabel);
    if (dto.quantity && !bands.includes(dto.quantity)) throw new BadRequestException('Choose one of the quantity options');
    const variant = dto.variantId ? product.variants.find((v) => v.id === dto.variantId) : undefined;
    if (dto.variantId && !variant) throw new BadRequestException('That option is no longer available. Reload the page.');
    if (dto.source === 'QUOTE' && !dto.quantity) throw new BadRequestException('Choose a quantity');
    if (dto.source === 'CALLBACK') {
      if (!dto.email) throw new BadRequestException('Enter your email address');
      if (!dto.company) throw new BadRequestException('Enter your company name');
      if (!dto.quantity) throw new BadRequestException('Choose an order quantity');
      if (!dto.locations) throw new BadRequestException('Choose the delivery locations');
    }

    const { id } = await this.prisma.corporateEnquiry.create({
      data: {
        source: dto.source,
        productId: product.id,
        productName: product.name,
        variantName: variant && product.variants.length > 1 ? variant.name : null,
        name: dto.name,
        phone: dto.phone,
        email: dto.email ?? null,
        company: dto.company ?? null,
        quantity: dto.quantity ?? null,
        locations: dto.locations ?? null,
      },
      select: { id: true },
    });
    return { id };
  }

  /** Garden Services call-back: the city and service must be ones a live form on that page offers. */
  private async createService(dto: SaveEnquiryDto): Promise<{ id: string }> {
    const forms = await this.prisma.homeSection.findMany({
      where: { page: 'SERVICES', kind: 'CALLBACK', isActive: true },
      select: { config: true },
    });
    if (!forms.length) throw new NotFoundException('Garden services are not taking requests right now');
    const offered = (key: 'cities' | 'services') =>
      new Set(forms.flatMap((f) => ((f.config ?? {}) as HomeSectionConfig)[key] ?? []));
    if (!dto.city || !offered('cities').has(dto.city)) throw new BadRequestException('Choose one of the cities we serve');
    if (!dto.service || !offered('services').has(dto.service)) throw new BadRequestException('Choose a service');
    const { id } = await this.prisma.corporateEnquiry.create({
      data: {
        source: 'SERVICE',
        name: dto.name,
        phone: dto.phone,
        email: dto.email ?? null,
        city: dto.city,
        service: dto.service,
        message: dto.message ?? null,
      },
      select: { id: true },
    });
    return { id };
  }

  async list(q: AdminEnquiryQueryDto): Promise<Paginated<AdminEnquiry> & { newCount: number }> {
    const page = q.page ?? 1;
    const s = q.search;
    const where: Prisma.CorporateEnquiryWhereInput = {
      ...(q.status && { status: q.status }),
      ...(s && {
        OR: [
          { name: { contains: s, mode: 'insensitive' } },
          { company: { contains: s, mode: 'insensitive' } },
          { email: { contains: s, mode: 'insensitive' } },
          { phone: { contains: s.replace(/\D/g, '') || s } },
          { productName: { contains: s, mode: 'insensitive' } },
          { city: { contains: s, mode: 'insensitive' } },
          { service: { contains: s, mode: 'insensitive' } },
        ],
      }),
    };
    const [rows, total, newCount] = await Promise.all([
      this.prisma.corporateEnquiry.findMany({
        where,
        include: { product: { select: { id: true, slug: true } } },
        orderBy: [{ createdAt: 'desc' }, { id: 'asc' }],
        skip: (page - 1) * PAGE_SIZE,
        take: PAGE_SIZE,
      }),
      this.prisma.corporateEnquiry.count({ where }),
      this.prisma.corporateEnquiry.count({ where: { status: 'NEW' } }),
    ]);
    return { items: rows.map(toAdmin), total, page, pageSize: PAGE_SIZE, newCount };
  }

  async update(id: string, dto: UpdateEnquiryDto): Promise<AdminEnquiry> {
    await this.find(id);
    const row = await this.prisma.corporateEnquiry.update({
      where: { id },
      data: { status: dto.status, note: dto.note },
      include: { product: { select: { id: true, slug: true } } },
    });
    return toAdmin(row);
  }

  async remove(id: string): Promise<void> {
    await this.find(id);
    await this.prisma.corporateEnquiry.delete({ where: { id } });
  }

  private async find(id: string) {
    const row = isUuid(id) ? await this.prisma.corporateEnquiry.findUnique({ where: { id }, select: { id: true } }) : null;
    if (!row) throw new NotFoundException('Enquiry not found');
    return row;
  }
}

const toAdmin = (r: Row): AdminEnquiry => ({
  id: r.id,
  source: r.source as EnquirySource,
  status: r.status,
  ...(r.product && { product: r.product }),
  productName: r.productName ?? undefined,
  variantName: r.variantName ?? undefined,
  name: r.name,
  phone: r.phone,
  email: r.email ?? undefined,
  company: r.company ?? undefined,
  quantity: r.quantity ?? undefined,
  locations: (r.locations ?? undefined) as EnquiryLocations | undefined,
  city: r.city ?? undefined,
  service: r.service ?? undefined,
  message: r.message ?? undefined,
  note: r.note,
  createdAt: r.createdAt.toISOString(),
  updatedAt: r.updatedAt.toISOString(),
});
