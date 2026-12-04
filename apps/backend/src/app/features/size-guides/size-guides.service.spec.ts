import { BadRequestException, ConflictException } from '@nestjs/common';
import { cleanSizeGuide, sizeGuideProblems } from '@ecotrivia/shared-utility';
import { PrismaService } from '../../database/prisma.service';
import { SizeGuidesService } from './size-guides.service';

const good = { name: ' Plant  sizes ', columns: ['Size', 'Plant height', 'Pot width'], rows: [['Small', '20–30 cm', '10 cm'], ['', ' ', ''], ['Medium', '40–50 cm', '15 cm']], note: '  Measured from the pot base. ' };

describe('size guide rules', () => {
  it('tidies text and drops empty rows', () => {
    expect(cleanSizeGuide(good)).toEqual({ name: 'Plant sizes', columns: good.columns, rows: [good.rows[0], good.rows[2]], note: 'Measured from the pot base.' });
    expect(sizeGuideProblems(cleanSizeGuide(good))).toEqual([]);
  });

  it('explains what is wrong', () => {
    const p = sizeGuideProblems({ name: 'X', columns: ['Size', 'size', ''], rows: [['', 'a', 'b'], ['M', 'a'], ['L', 'x'.repeat(41), '']], note: null });
    expect(p).toEqual(expect.arrayContaining([
      expect.stringContaining('Name'),
      'Two columns have the same heading',
      expect.stringContaining('Every column needs a heading'),
      expect.stringContaining('Row 1: fill in the first column'),
      'Row 2: one cell per column',
      expect.stringContaining('Row 3: cells up to 40'),
    ]));
  });
});

describe('SizeGuidesService', () => {
  const make = () => {
    const prisma = {
      sizeGuide: { findFirst: jest.fn().mockResolvedValue(null), findUnique: jest.fn().mockResolvedValue({ id: 'x' }), create: jest.fn(), delete: jest.fn(), count: jest.fn() },
      product: { count: jest.fn().mockResolvedValue(0) },
    };
    prisma.sizeGuide.create.mockImplementation(({ data }) => ({ id: '11111111-1111-4111-8111-111111111111', ...data, updatedAt: new Date() }));
    return { prisma, service: new SizeGuidesService(prisma as unknown as PrismaService) };
  };
  const id = '11111111-1111-4111-8111-111111111111';

  it('saves a tidied chart and refuses bad ones or a taken name (any case)', async () => {
    const { prisma, service } = make();
    const saved = await service.create(good as never);
    expect(saved).toMatchObject({ name: 'Plant sizes', rows: [good.rows[0], good.rows[2]], productCount: 0 });
    await expect(service.create({ ...good, rows: [] } as never)).rejects.toThrow(BadRequestException);
    prisma.sizeGuide.findFirst.mockResolvedValue({ id: 'other' });
    await expect(service.create({ ...good, name: 'PLANT SIZES' } as never)).rejects.toThrow('Another size guide has this name');
  });

  it("won't delete a chart products use", async () => {
    const { prisma, service } = make();
    prisma.product.count.mockResolvedValue(2);
    await expect(service.remove(id)).rejects.toThrow(ConflictException);
    expect(prisma.sizeGuide.delete).not.toHaveBeenCalled();
    prisma.product.count.mockResolvedValue(0);
    await service.remove(id);
    expect(prisma.sizeGuide.delete).toHaveBeenCalledWith({ where: { id } });
  });

  it('a product can only point at a real chart', async () => {
    const { prisma, service } = make();
    await expect(service.assertExists(null)).resolves.toBeUndefined();
    prisma.sizeGuide.count.mockResolvedValue(0);
    await expect(service.assertExists(id)).rejects.toThrow('no longer exists');
    await expect(service.assertExists('nope')).rejects.toThrow('no longer exists');
  });
});
