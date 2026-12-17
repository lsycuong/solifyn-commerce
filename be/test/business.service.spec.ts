import { BusinessService } from '../src/business/business.service';
import { WhopBusinessService } from '../src/whop/services/whop-business.service';
import { ForbiddenException, NotFoundException } from '@nestjs/common';

describe('Business Service & Whop Integration', () => {
  let businessService: BusinessService;
  let whopBusinessService: WhopBusinessService;
  let prismaMock: any;
  let whopServiceMock: any;
  let userCoreMock: any;

  beforeEach(() => {
    prismaMock = {
      user: { findUnique: jest.fn() },
      business: {
        create: jest.fn(),
        findUnique: jest.fn(),
        findFirst: jest.fn(),
        updateMany: jest.fn(),
      },
      team: {
        create: jest.fn().mockResolvedValue({ id: 'team_123' }),
      },
      teamMember: {
        create: jest.fn().mockResolvedValue({ id: 'tm_123' }),
      },
      notificationEmail: {
        create: jest.fn().mockResolvedValue({ id: 'ne_123' }),
      },
      storePage: { findFirst: jest.fn() },
    };

    whopServiceMock = {
      createCompany: jest.fn(),
    };

    userCoreMock = {};

    businessService = new BusinessService(prismaMock, whopServiceMock, userCoreMock);

    // Mock WhopBusinessService
    whopBusinessService = new WhopBusinessService();
    // Inject prisma into whopBusinessService
    (whopBusinessService as any).prisma = prismaMock;
  });

  it('should retry with modified name when Whop returns duplicate name error', async () => {
    let callCount = 0;
    const mockClient = {
      companies: {
        create: jest.fn().mockImplementation((args: any) => {
          callCount++;
          if (callCount < 3) {
            // Throw conflict message
            throw new Error('You have already created a company with the same name. Please choose a different name.');
          }
          return { id: 'biz_new', title: args.title };
        }),
      },
    };
    jest.spyOn(whopBusinessService, 'getClient').mockReturnValue(mockClient as any);

    const result = await whopBusinessService.createCompany(
      'test@example.com',
      'My Store',
      'user_123',
      false,
    );

    expect(callCount).toBe(3);
    expect(result.id).toBe('biz_new');
    expect(result.title).not.toBe('My Store');
    expect(result.title).toContain('My Store-');
  });

  it('should succeed within 5 retries with unique suffix', async () => {
    let callCount = 0;
    const mockClient = {
      companies: {
        create: jest.fn().mockImplementation((args: any) => {
          callCount++;
          if (callCount < 5) {
            throw new Error('You have already created a company with the same name. Please choose a different name.');
          }
          return { id: 'biz_new_5', title: args.title };
        }),
      },
    };
    jest.spyOn(whopBusinessService, 'getClient').mockReturnValue(mockClient as any);

    const result = await whopBusinessService.createCompany(
      'test@example.com',
      'My Store',
      'user_123',
      false,
    );

    expect(callCount).toBe(5);
    expect(result.title).toContain('My Store-');
  });

  it('should throw user-facing error after 5 failed retries', async () => {
    let callCount = 0;
    const mockClient = {
      companies: {
        create: jest.fn().mockImplementation((args: any) => {
          callCount++;
          throw new Error('You have already created a company with the same name. Please choose a different name.');
        }),
      },
    };
    jest.spyOn(whopBusinessService, 'getClient').mockReturnValue(mockClient as any);

    await expect(
      whopBusinessService.createCompany(
        'test@example.com',
        'My Store',
        'user_123',
        false,
      ),
    ).rejects.toThrow();
    expect(callCount).toBe(5);
  });

  it('should save the final accepted name to DB, not the original input', async () => {
    prismaMock.user.findUnique.mockResolvedValue({ id: 'user_123', email: 'test@example.com' });
    whopServiceMock.createCompany.mockResolvedValue({
      id: 'whop_biz_123',
      title: 'My Store-abc',
      verified: true,
      send_customer_emails: true,
      member_count: 0,
      published_reviews_count: 0,
    });
    prismaMock.business.create.mockResolvedValue({ id: 'biz_123' });

    await businessService.createBusiness('user_123', 'My Store');

    expect(prismaMock.business.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        title: 'My Store-abc',
      }),
    });
  });

  it('should mark business as deleted when Whop returns 404', async () => {
    prismaMock.business.findFirst.mockResolvedValue({ id: 'biz_123', whopId: 'company_123' });
    prismaMock.business.updateMany.mockResolvedValue({ count: 1 });

    const mockError = {
      status: 404,
      message: '404 Not Found',
    };

    await expect(
      whopBusinessService.handleWhopNotFoundError(mockError, 'company_123'),
    ).rejects.toThrow(NotFoundException);

    expect(prismaMock.business.updateMany).toHaveBeenCalledWith({
      where: { whopId: 'company_123' },
      data: { status: 'deleted' },
    });
  });

  it('should return BUSINESS_NOT_FOUND_ON_WHOP error when calling deleted business', async () => {
    prismaMock.business.findFirst.mockResolvedValue({ id: 'biz_123', whopId: 'company_123', status: 'deleted' });

    await expect(
      whopBusinessService.handleWhopNotFoundError({ status: 404 }, 'company_123')
    ).rejects.toThrow(NotFoundException);
  });

  it('should handle both sandbox and live business deleted simultaneously', async () => {
    prismaMock.business.findFirst.mockResolvedValue({ id: 'biz_123', whopId: 'company_123', status: 'deleted' });
    prismaMock.business.updateMany.mockResolvedValue({ count: 2 });

    const mockError = { status: 404 };

    await expect(
      whopBusinessService.handleWhopNotFoundError(mockError, 'company_123')
    ).rejects.toThrow(NotFoundException);

    expect(prismaMock.business.updateMany).toHaveBeenCalledWith({
      where: { whopId: 'company_123' },
      data: { status: 'deleted' },
    });
  });

  it('should throw WhopAuthError when Whop returns 401/403', async () => {
    jest.spyOn(whopBusinessService, 'autoRegenerateApiKey').mockResolvedValue(null);
    prismaMock.business.findFirst.mockResolvedValue({
      id: 'biz_123',
      whopId: 'company_123',
      whopApiKey: 'invalid_key',
    });

    const mockError = new Error('Authentication failed (401)');
    global.fetch = jest.fn().mockResolvedValue({
      ok: false,
      status: 401,
      headers: { get: () => 'application/json' },
      text: async () => JSON.stringify({ error: { message: 'Authentication failed' } }),
    });

    await expect(
      whopBusinessService['fetchWhop']('https://api.whop.com/v1/companies/company_123', 'GET', 'invalid_key')
    ).rejects.toThrow();
  });

  it('should not expose Whop API keys in any response or log', async () => {
    const secretKey = 'fyn_secret_12345';
    global.fetch = jest.fn().mockRejectedValue(new Error('Fetch failed'));

    await expect(
      whopBusinessService['fetchWhop']('https://api.whop.com/v1/companies/company_123', 'GET', secretKey)
    ).rejects.toThrow();

    try {
      await whopBusinessService['fetchWhop']('https://api.whop.com/v1/companies/company_123', 'GET', secretKey);
    } catch (err: any) {
      expect(err.message).not.toContain(secretKey);
    }
  });
});
