import { PrismaService } from '../../database/prisma.service';
import { SaveEnquiryDto } from './dto/enquiry.dto';
import { EnquiriesService } from './enquiries.service';

const PRODUCT = '11111111-1111-4111-8111-111111111111';
const V1 = '22222222-2222-4222-8222-222222222222';
const bulk = { tiers: [{ min: 30, max: 50, percentOff: 25 }, { min: 51, max: null, percentOff: 34 }], perks: [] };

const quote = (over: Partial<SaveEnquiryDto> = {}): SaveEnquiryDto => ({
  source: 'QUOTE', productId: PRODUCT, name: 'Asha Kumar', phone: '9876543210', quantity: '30–50', ...over,
});

describe('EnquiriesService', () => {
  let service: EnquiriesService;
  let prisma: { product: { findUnique: jest.Mock }; homeSection: { findMany: jest.Mock }; corporateEnquiry: Record<string, jest.Mock> };

  beforeEach(() => {
    prisma = {
      product: {
        findUnique: jest.fn().mockResolvedValue({
          id: PRODUCT, name: 'Jade Gift', status: 'ACTIVE', bulkPricing: bulk, variants: [{ id: V1, name: 'Small' }, { id: 'v2', name: 'Large' }],
        }),
      },
      homeSection: { findMany: jest.fn().mockResolvedValue([{ config: { cities: ['Pune', 'Mumbai'], services: ['Garden maintenance'] } }]) },
      corporateEnquiry: { create: jest.fn().mockResolvedValue({ id: 'e1' }) },
    };
    service = new EnquiriesService(prisma as unknown as PrismaService);
  });

  const service_ = (over: Partial<SaveEnquiryDto> = {}): SaveEnquiryDto => ({
    source: 'SERVICE', name: 'Asha Kumar', phone: '9876543210', city: 'Pune', service: 'Garden maintenance', ...over,
  });

  it('saves a Garden Services request with its city and service, and no product', async () => {
    await expect(service.create(service_({ message: 'Terrace garden, 20 pots' }))).resolves.toEqual({ id: 'e1' });
    expect(prisma.homeSection.findMany.mock.calls[0][0].where).toEqual({ page: 'SERVICES', kind: 'CALLBACK', isActive: true });
    expect(prisma.corporateEnquiry.create.mock.calls[0][0].data).toEqual({
      source: 'SERVICE', name: 'Asha Kumar', phone: '9876543210', email: null, city: 'Pune', service: 'Garden maintenance', message: 'Terrace garden, 20 pots',
    });
    expect(prisma.product.findUnique).not.toHaveBeenCalled();
  });

  it('takes only the cities and services a live form offers, and none when no form is live', async () => {
    await expect(service.create(service_({ city: 'Chennai' }))).rejects.toThrow('cities we serve');
    await expect(service.create(service_({ service: 'Landscaping' }))).rejects.toThrow('Choose a service');
    prisma.homeSection.findMany.mockResolvedValueOnce([]);
    await expect(service.create(service_())).rejects.toThrow('not taking requests');
    expect(prisma.corporateEnquiry.create).not.toHaveBeenCalled();
  });

  it('saves a quote request with the product and option names as they were', async () => {
    await expect(service.create(quote({ variantId: V1 }))).resolves.toEqual({ id: 'e1' });
    expect(prisma.corporateEnquiry.create.mock.calls[0][0].data).toMatchObject({
      source: 'QUOTE', productName: 'Jade Gift', variantName: 'Small', quantity: '30–50', email: null,
    });
  });

  it('only takes enquiries for bulk-priced products on the store', async () => {
    prisma.product.findUnique.mockResolvedValueOnce({ id: PRODUCT, name: 'Pot', status: 'ACTIVE', bulkPricing: null, variants: [] });
    await expect(service.create(quote())).rejects.toThrow('no longer takes bulk orders');
    prisma.product.findUnique.mockResolvedValueOnce({ id: PRODUCT, name: 'Jade', status: 'DRAFT', bulkPricing: bulk, variants: [] });
    await expect(service.create(quote())).rejects.toThrow('no longer takes bulk orders');
  });

  it("refuses a quantity that is not one of the product's bands, and an unknown option", async () => {
    await expect(service.create(quote({ quantity: '5–10' }))).rejects.toThrow('quantity options');
    await expect(service.create(quote({ variantId: '33333333-3333-4333-8333-333333333333' }))).rejects.toThrow('no longer available');
    await expect(service.create(quote({ quantity: undefined }))).rejects.toThrow('Choose a quantity');
  });

  it('needs email, company, quantity and locations on the call-back form', async () => {
    const cb = (over: Partial<SaveEnquiryDto>) => quote({ source: 'CALLBACK', email: 'a@b.co', company: 'Acme', quantity: '51+', locations: 'SINGLE', ...over });
    await expect(service.create(cb({ email: undefined }))).rejects.toThrow('email');
    await expect(service.create(cb({ company: undefined }))).rejects.toThrow('company');
    await expect(service.create(cb({ locations: undefined }))).rejects.toThrow('delivery locations');
    await expect(service.create(cb({}))).resolves.toEqual({ id: 'e1' });
    expect(prisma.corporateEnquiry.create.mock.calls[0][0].data).toMatchObject({ company: 'Acme', locations: 'SINGLE', quantity: '51+' });
  });
});
