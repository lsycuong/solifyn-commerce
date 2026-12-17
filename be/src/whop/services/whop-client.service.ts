import { Inject, Injectable, Logger, NotFoundException, ForbiddenException } from '@nestjs/common';
import Whop from '@whop/sdk';
import { PrismaService } from '../../prisma.service';

@Injectable()
export class WhopClientService {
  protected readonly logger = new Logger(WhopClientService.name);
  private client: Whop;

  @Inject(PrismaService)
  protected readonly prisma: PrismaService;

  constructor() {
    const apiKey = process.env.WHOP_API_KEY;
    const isLive = apiKey?.startsWith('apik_o') || (process.env.NODE_ENV === 'production' && !apiKey?.startsWith('apik_n'));

    if (process.env.NODE_ENV === 'production' && apiKey && apiKey.startsWith('apik_n')) {
      this.logger.warn(
        `WHOP_API_KEY starts with 'apik_n' (Sandbox/Test key). Whop client will automatically operate in Sandbox mode.`,
      );
    }

    const baseURL = isLive
      ? process.env.WHOP_BASE_URL ||
      'https://api.whop.com/api/v1'
      : process.env.WHOP_BASE_URL ||
      'https://sandbox-api.whop.com/api/v1';

    this.client = new Whop({
      apiKey: apiKey || '',
      baseURL,
    });
  }

  async autoRegenerateApiKey(
    companyId: string,
    isLive: boolean,
  ): Promise<string | null> {
    try {
      this.logger.warn(
        `API key unauthorized for company ${companyId}. Attempting auto-healing key regeneration...`,
      );
      const parentApiKey = process.env.WHOP_API_KEY || '';
      const resolvedIsLive = parentApiKey.startsWith('apik_o') || (isLive && !parentApiKey.startsWith('apik_n'));
      const parentCompanyId = this.getParentCompanyId(resolvedIsLive);
      const url = `${this.getBaseUrl(resolvedIsLive)}/companies/${parentCompanyId}/api_keys`;

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${parentApiKey || ''}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          child_company_id: companyId,
          name: `${isLive ? 'Live' : 'Test'} API Key (Auto-Healed)`,
          role: 'owner',
        }),
      });

      if (!response.ok) {
        throw new Error(
          `Failed to request child key from Whop: ${response.statusText}`,
        );
      }

      const keyData = await response.json();

      if (keyData && keyData.secret_key) {
        // Update database
        await this.prisma.business.update({
          where: { whopId: companyId },
          data: { whopApiKey: keyData.secret_key },
        });
        this.logger.log(
          `Auto-healing successful! New API Key saved for company ${companyId}`,
        );
        return keyData.secret_key;
      }
    } catch (e: any) {
      this.logger.error(
        `Auto-healing failed for company ${companyId}: ${e.message}`,
      );
    }
    return null;
  }

  async handleWhopNotFoundError(error: any, companyId: string | null | undefined) {
    const isNotFoundError = error?.status === 404 || error?.statusCode === 404 || error?.message?.includes('404');
    if (isNotFoundError && companyId) {
      const businessExists = await this.prisma.business.findFirst({
        where: { whopId: companyId },
      });
      if (businessExists) {
        this.logger.warn(`Whop SDK returned 404 for company ${companyId}. Marking business status as 'deleted'.`);
        await this.prisma.business.updateMany({
          where: { whopId: companyId },
          data: { status: 'deleted' },
        });
        throw new NotFoundException({
          error: 'BUSINESS_NOT_FOUND_ON_WHOP',
          message: 'The associated business was deleted on Whop.',
        });
      }
    }
  }

  getClient(isLive: boolean) {
    // In environment-isolated mode, we ignore isLive and use the pre-configured client
    // unless we want to keep supporting dual-mode (not recommended anymore)
    return this.client;
  }

  getBaseUrl(isLive: boolean): string {
    return isLive
      ? process.env.WHOP_BASE_URL ||
      'https://api.whop.com/api/v1'
      : process.env.WHOP_BASE_URL ||
      'https://sandbox-api.whop.com/api/v1';
  }

  getParentCompanyId(isLive: boolean): string {
    // Prioritize generic environment variable
    if (process.env.WHOP_PARENT_COMPANY_ID)
      return process.env.WHOP_PARENT_COMPANY_ID;

    return isLive
      ? 'biz_dxVInU2smwYZUU'
      : 'biz_6VlnFC4czQJau9';
  }

  protected async fetchWhop(
    url: string,
    method: string,
    apiKey: string,
    body?: any,
  ) {
    // Check if business status is deleted before making request
    let preCompanyId: string | null = null;
    try {
      const companyMatch = url.match(/companies\/(biz_[a-zA-Z0-9]+)/);
      if (companyMatch) {
        preCompanyId = companyMatch[1];
      } else {
        const parsedUrl = new URL(url);
        preCompanyId = parsedUrl.searchParams.get('company_id');
      }
    } catch (e) { }

    if (!preCompanyId && apiKey) {
      const business = await this.prisma.business.findFirst({
        where: { whopApiKey: apiKey },
      });
      if (business) {
        preCompanyId = business.whopId;
      }
    }

    if (preCompanyId) {
      const business = await this.prisma.business.findFirst({
        where: { whopId: preCompanyId },
      });
      if (business && business.status === 'deleted') {
        throw new ForbiddenException({
          error: 'BUSINESS_NOT_FOUND_ON_WHOP',
          message: 'The associated business was deleted on Whop.',
        });
      }
    }

    try {
      const response = await fetch(url, {
        method,
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: body ? JSON.stringify(body) : undefined,
      });

      if (!response.ok) {
        if (response.status === 404) {
          let companyId: string | null = null;
          try {
            const companyMatch = url.match(/companies\/(biz_[a-zA-Z0-9]+)/);
            if (companyMatch) {
              companyId = companyMatch[1];
            } else {
              const parsedUrl = new URL(url);
              companyId = parsedUrl.searchParams.get('company_id');
            }
          } catch (e) { }

          if (!companyId && apiKey) {
            const businesses = await this.prisma.business.findMany();
            const business = businesses.find((b) => b.whopApiKey === apiKey);
            if (business) {
              companyId = business.whopId;
            }
          }

          if (companyId) {
            const businessExists = await this.prisma.business.findFirst({
              where: { whopId: companyId },
            });
            if (businessExists) {
              this.logger.warn(
                `Whop returned 404 for company ${companyId}. Marking business status as 'deleted'.`,
              );
              await this.prisma.business.updateMany({
                where: { whopId: companyId },
                data: { status: 'deleted' },
              });
              throw new NotFoundException({
                error: 'BUSINESS_NOT_FOUND_ON_WHOP',
                message: 'The associated business was deleted on Whop.',
              });
            }
          }
        }

        if (response.status === 401) {
          // Attempt self-healing
          let companyId: string | null = null;
          const platformApiKey = process.env.WHOP_API_KEY || '';
          const isLive = platformApiKey.startsWith('apik_o') || (process.env.NODE_ENV === 'production' && !platformApiKey.startsWith('apik_n'));

          try {
            // 1. Try matching companies/biz_xxx pattern in URL
            const companyMatch = url.match(/companies\/(biz_[a-zA-Z0-9]+)/);
            if (companyMatch) {
              companyId = companyMatch[1];
            } else {
              // 2. Try parsing from URL search parameter company_id
              const parsedUrl = new URL(url);
              companyId = parsedUrl.searchParams.get('company_id');
            }
          } catch (e) { }

          // 3. Fallback: Find the business in database using the invalid API Key
          if (!companyId && apiKey) {
            const businesses = await this.prisma.business.findMany();
            const business = businesses.find((b) => b.whopApiKey === apiKey);
            if (business) {
              companyId = business.whopId;
            }
          }

          if (companyId) {
            const newKey = await this.autoRegenerateApiKey(companyId, isLive);
            if (newKey) {
              // Retry the API request with the new key!
              return this.fetchWhop(url, method, newKey, body);
            }
          }
        }

        const contentType = response.headers.get('content-type');
        if (contentType && contentType.includes('text/html')) {
          const err = new Error(
            `API Error: ${response.status} (Service temporarily unavailable)`,
          ) as any;
          err.status = response.status;
          throw err;
        }
        const errorBody = await response.text();
        let errorMessage = errorBody;
        try {
          const parsed = JSON.parse(errorBody);
          errorMessage = parsed?.error?.message || parsed?.message || errorBody;
        } catch (e) { }
        const err = new Error(errorMessage) as any;
        err.status = response.status;
        throw err;
      }

      return await response.json();
    } catch (error: any) {
      // Catch also generic string matching for 401/unauthorized errors
      const isAuthError =
        error.message.includes('401') ||
        error.message.includes('unauthorized') ||
        error.message.includes('Authentication failed');

      if (isAuthError) {
        let companyId: string | null = null;
        const platformApiKey = process.env.WHOP_API_KEY || '';
        const isLive = platformApiKey.startsWith('apik_o') || (process.env.NODE_ENV === 'production' && !platformApiKey.startsWith('apik_n'));

        try {
          const companyMatch = url.match(/companies\/(biz_[a-zA-Z0-9]+)/);
          if (companyMatch) {
            companyId = companyMatch[1];
          } else {
            const parsedUrl = new URL(url);
            companyId = parsedUrl.searchParams.get('company_id');
          }
        } catch (e) { }

        if (!companyId && apiKey) {
          const businesses = await this.prisma.business.findMany();
          const business = businesses.find((b) => b.whopApiKey === apiKey);
          if (business) {
            companyId = business.whopId;
          }
        }

        if (companyId) {
          const newKey = await this.autoRegenerateApiKey(companyId, isLive);
          if (newKey) {
            return this.fetchWhop(url, method, newKey, body);
          }
        }
      }

      this.logger.error(`Fetch Error [${method} ${url}]: ${error.message}`);
      throw error;
    }
  }

  getWhopSdkClient(apiKey: string, isLive: boolean, companyId?: string): Whop {
    const resolvedIsLive = apiKey?.startsWith('apik_o') || (isLive && !apiKey?.startsWith('apik_n'));
    const client = new Whop({
      apiKey,
      baseURL: resolvedIsLive ? undefined : this.getBaseUrl(false),
    });

    return new Proxy(client, {
      get: (target, prop) => {
        const service = Reflect.get(target, prop);

        if (service && typeof service === 'object') {
          return new Proxy(service, {
            get: (subTarget, subProp) => {
              const method = Reflect.get(subTarget, subProp);
              if (typeof method === 'function') {
                return (...args: any[]) => {
                  let resolvedCompanyId = companyId;

                  const resolveCompanyId = async () => {
                    if (!resolvedCompanyId && apiKey) {
                      try {
                        const business = await this.prisma.business.findFirst({
                          where: { whopApiKey: apiKey },
                        });
                        if (business) {
                          resolvedCompanyId = business.whopId;
                        }
                      } catch (dbErr) { }
                    }
                  };

                  const checkDeleted = async () => {
                    await resolveCompanyId();
                    if (resolvedCompanyId) {
                      const business = await this.prisma.business.findFirst({
                        where: { whopId: resolvedCompanyId },
                      });
                      if (business && business.status === 'deleted') {
                        throw new ForbiddenException({
                          error: 'BUSINESS_NOT_FOUND_ON_WHOP',
                          message: 'The associated business was deleted on Whop.',
                        });
                      }
                    }
                  };

                  try {
                    const result = method.apply(subTarget, args);

                    // Case 1: Result is an Async Iterable (like memberships.list)
                    if (
                      result &&
                      typeof result === 'object' &&
                      (Symbol.asyncIterator in result ||
                        typeof result[Symbol.asyncIterator] === 'function')
                    ) {
                      let activeIterator = result[Symbol.asyncIterator]();

                      return {
                        [Symbol.asyncIterator]() {
                          return {
                            async next() {
                              try {
                                await checkDeleted();
                                return await activeIterator.next();
                              } catch (error: any) {
                                if (error instanceof ForbiddenException || error?.response?.error === 'BUSINESS_NOT_FOUND_ON_WHOP') {
                                  throw error;
                                }
                                const isAuthError =
                                  error.message?.includes('401') ||
                                  error.message?.includes('unauthorized') ||
                                  error.message?.includes(
                                    'Authentication failed',
                                  );

                                if (isAuthError) {
                                  await resolveCompanyId();
                                  if (resolvedCompanyId) {
                                    const newKey =
                                      await this.autoRegenerateApiKey(
                                        resolvedCompanyId,
                                        isLive,
                                      );
                                    if (newKey) {
                                      const newClient = new Whop({
                                        apiKey: newKey,
                                        baseURL: isLive
                                          ? undefined
                                          : this.getBaseUrl(false),
                                      });
                                      const newSubService = Reflect.get(
                                        newClient,
                                        prop,
                                      );
                                      const newMethod = Reflect.get(
                                        newSubService,
                                        subProp,
                                      );
                                      const newResult = newMethod.apply(
                                        newSubService,
                                        args,
                                      );
                                      activeIterator =
                                        newResult[Symbol.asyncIterator]();
                                      return await activeIterator.next();
                                    }
                                  }
                                }
                                await resolveCompanyId();
                                await this.handleWhopNotFoundError(error, resolvedCompanyId);
                                throw error;
                              }
                            },
                          };
                        },
                      };
                    }

                    // Case 2: Result is a Promise
                    if (result instanceof Promise) {
                      return checkDeleted().then(() => result).catch(async (error: any) => {
                        if (error instanceof ForbiddenException || error?.response?.error === 'BUSINESS_NOT_FOUND_ON_WHOP') {
                          throw error;
                        }
                        const isAuthError =
                          error.message?.includes('401') ||
                          error.message?.includes('unauthorized') ||
                          error.message?.includes('Authentication failed');

                        if (isAuthError) {
                          await resolveCompanyId();
                          if (resolvedCompanyId) {
                            const newKey = await this.autoRegenerateApiKey(
                              resolvedCompanyId,
                              isLive,
                            );
                            if (newKey) {
                              const newClient = new Whop({
                                apiKey: newKey,
                                baseURL: isLive
                                  ? undefined
                                  : this.getBaseUrl(false),
                              });
                              const newSubService = Reflect.get(
                                newClient,
                                prop,
                              );
                              const newMethod = Reflect.get(
                                newSubService,
                                subProp,
                              );
                              return await newMethod.apply(newSubService, args);
                            }
                          }
                        }
                        await resolveCompanyId();
                        await this.handleWhopNotFoundError(error, resolvedCompanyId);
                        throw error;
                      });
                    }

                    return result;
                  } catch (error: any) {
                    // Synchronous error catch (e.g. invalid arguments or immediate 401)
                    const isAuthError =
                      error.message?.includes('401') ||
                      error.message?.includes('unauthorized') ||
                      error.message?.includes('Authentication failed');

                    if (isAuthError) {
                      return (async () => {
                        await resolveCompanyId();
                        if (resolvedCompanyId) {
                          const newKey = await this.autoRegenerateApiKey(
                            resolvedCompanyId,
                            isLive,
                          );
                          if (newKey) {
                            const newClient = new Whop({
                              apiKey: newKey,
                              baseURL: isLive
                                ? undefined
                                : this.getBaseUrl(false),
                            });
                            const newSubService = Reflect.get(newClient, prop);
                            const newMethod = Reflect.get(
                              newSubService,
                              subProp,
                            );
                            return await newMethod.apply(newSubService, args);
                          }
                        }
                        throw error;
                      })();
                    }
                    const isNotFoundError = error?.status === 404 || error?.statusCode === 404 || error?.message?.includes('404');
                    if (isNotFoundError) {
                      return (async () => {
                        await resolveCompanyId();
                        await this.handleWhopNotFoundError(error, resolvedCompanyId);
                        throw error;
                      })();
                    }
                    throw error;
                  }
                };
              }
              return method;
            },
          });
        }
        return service;
      },
    }) as any;
  }
}
