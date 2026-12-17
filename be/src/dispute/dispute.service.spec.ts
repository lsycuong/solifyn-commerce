import { Test, TestingModule } from '@nestjs/testing';
import { DisputeService } from './dispute.service';
import { PrismaService } from '../prisma.service';
import { UserService } from '../user/user.service';
import { WhopService } from '../whop/whop.service';
import { BadRequestException, NotFoundException } from '@nestjs/common';

describe('DisputeService', () => {
  let service: DisputeService;
  let prisma: PrismaService;
  let whopService: WhopService;

  const mockBusiness = {
    id: 'biz_123',
    whopApiKey: 'whop_key_123',
  };

  const mockDispute = {
    id: 'dspt_local_123',
    whopId: 'dspt_whop_123',
    status: 'needs_response',
  };

  const mockWhopResponse = {
    id: 'dspt_whop_123',
    status: 'under_review',
    amount: 100,
    currency: 'usd',
    reason: 'Product not received',
    editable: false,
    needs_response_by: '2026-06-10T00:00:00Z',
  };

  beforeEach(async () => {
    process.env.NODE_ENV = 'production';
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DisputeService,
        {
          provide: PrismaService,
          useValue: {
            dispute: {
              findFirst: jest.fn(),
              update: jest.fn(),
            },
            business: {
              findUnique: jest.fn(),
            },
          },
        },
        {
          provide: UserService,
          useValue: {
            getUserById: jest.fn(),
          },
        },
        {
          provide: WhopService,
          useValue: {
            updateDisputeEvidence: jest.fn(),
            submitDisputeEvidence: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<DisputeService>(DisputeService);
    prisma = module.get<PrismaService>(PrismaService);
    whopService = module.get<WhopService>(WhopService);
  });

  describe('updateEvidence', () => {
    it('should successfully update evidence and sync with DB', async () => {
      jest
        .spyOn((prisma as any).business, 'findUnique')
        .mockResolvedValue(mockBusiness as any);
      jest.spyOn(service, 'findOne').mockResolvedValue(mockDispute as any);
      jest
        .spyOn(whopService, 'updateDisputeEvidence')
        .mockResolvedValue(mockWhopResponse);
      jest
        .spyOn((prisma as any).dispute, 'update')
        .mockResolvedValue({ ...mockDispute, status: 'under_review' } as any);

      const result = await service.updateEvidence(
        'biz_123',
        'dspt_local_123',
        { notes: 'Test notes' },
      );

      expect(whopService.updateDisputeEvidence).toHaveBeenCalledWith(
        'dspt_whop_123',
        'whop_key_123',
        true,
        { notes: 'Test notes' },
      );
      expect((prisma as any).dispute.update).toHaveBeenCalled();
      expect(result.status).toBe('under_review');
    });

    it('should throw BadRequestException if business API key is missing', async () => {
      jest
        .spyOn((prisma as any).business, 'findUnique')
        .mockResolvedValue({ ...mockBusiness, whopApiKey: null } as any);

      await expect(
        service.updateEvidence('biz_123', 'dspt_123', {}),
      ).rejects.toThrow(BadRequestException);
    });

    it('should throw NotFoundException if dispute not found', async () => {
      jest
        .spyOn((prisma as any).business, 'findUnique')
        .mockResolvedValue(mockBusiness as any);
      jest.spyOn(service, 'findOne').mockResolvedValue(null);

      await expect(
        service.updateEvidence('biz_123', 'dspt_123', {}),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('submitEvidence', () => {
    it('should successfully submit evidence and sync with DB', async () => {
      jest
        .spyOn((prisma as any).business, 'findUnique')
        .mockResolvedValue(mockBusiness as any);
      jest.spyOn(service, 'findOne').mockResolvedValue(mockDispute as any);
      jest
        .spyOn(whopService, 'submitDisputeEvidence')
        .mockResolvedValue(mockWhopResponse);
      jest
        .spyOn((prisma as any).dispute, 'update')
        .mockResolvedValue({ ...mockDispute, status: 'under_review' } as any);

      const result = await service.submitEvidence(
        'biz_123',
        'dspt_local_123',
      );

      expect(whopService.submitDisputeEvidence).toHaveBeenCalledWith(
        'dspt_whop_123',
        'whop_key_123',
        true,
      );
      expect((prisma as any).dispute.update).toHaveBeenCalled();
      expect(result.status).toBe('under_review');
    });
  });
});
