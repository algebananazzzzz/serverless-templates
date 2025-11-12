import type { Browser } from 'puppeteer-core';

const launchSinglePageMock = jest.fn();
jest.mock('../browser/browser', () => ({
  __esModule: true,
  launchSinglePage: (...args: [boolean]) => launchSinglePageMock(...args),
}));

const setTimeoutMock = jest.fn();
jest.mock('node:timers/promises', () => ({
  setTimeout: (...args: [number]) => setTimeoutMock(...args),
}));

const dotenvConfigMock = jest.fn();
jest.mock('dotenv', () => ({
  __esModule: true,
  default: { config: dotenvConfigMock },
}));

const flushAsyncTasks = () => new Promise<void>(resolve => setImmediate(resolve));

describe('index entrypoint', () => {
  const originalEnv = process.env.ENVIRONMENT;

  beforeEach(() => {
    jest.resetModules();
    launchSinglePageMock.mockReset();
    setTimeoutMock.mockReset();
    dotenvConfigMock.mockReset();
  });

  afterEach(() => {
    process.env.ENVIRONMENT = originalEnv;
  });

  it('invokes the automation flow and returns a Lambda response in production', async () => {
    process.env.ENVIRONMENT = 'production';
    const closeMock = jest.fn().mockResolvedValue(undefined);
    launchSinglePageMock.mockResolvedValue({
      browser: { close: closeMock } as unknown as Browser,
      page: {},
    });
    setTimeoutMock.mockResolvedValue(undefined);

    const { handler } = await import('../index');
    const response = await handler();

    expect(launchSinglePageMock).toHaveBeenCalledWith(true);
    expect(setTimeoutMock).toHaveBeenCalledWith(3000);
    expect(closeMock).toHaveBeenCalledTimes(1);
    expect(response).toEqual({
      statusCode: 200,
      body: JSON.stringify('✅ Web scraping automation completed'),
    });
  });

  it('loads dotenv config and kicks off automation immediately when not in production', async () => {
    delete process.env.ENVIRONMENT;

    const closeMock = jest.fn().mockResolvedValue(undefined);
    launchSinglePageMock.mockResolvedValue({
      browser: { close: closeMock } as unknown as Browser,
      page: {},
    });
    setTimeoutMock.mockResolvedValue(undefined);

    await import('../index');
    await flushAsyncTasks();

    expect(dotenvConfigMock).toHaveBeenCalledTimes(1);
    expect(launchSinglePageMock).toHaveBeenCalledTimes(1);
    expect(launchSinglePageMock).toHaveBeenCalledWith(false);
    expect(setTimeoutMock).toHaveBeenCalledWith(3000);
    expect(closeMock).toHaveBeenCalledTimes(1);
  });

  it('keeps using development settings when handler executes outside production', async () => {
    process.env.ENVIRONMENT = 'staging';

    const bootstrapBrowser = { close: jest.fn().mockResolvedValue(undefined) } as unknown as Browser;
    const handlerBrowser = { close: jest.fn().mockResolvedValue(undefined) } as unknown as Browser;

    launchSinglePageMock
      .mockResolvedValueOnce({
        browser: bootstrapBrowser,
        page: {},
      })
      .mockResolvedValueOnce({
        browser: handlerBrowser,
        page: {},
      });
    setTimeoutMock.mockResolvedValue(undefined);

    const { handler } = await import('../index');
    await flushAsyncTasks();

    const response = await handler();

    expect(launchSinglePageMock).toHaveBeenNthCalledWith(1, false);
    expect(launchSinglePageMock).toHaveBeenNthCalledWith(2, false);
    expect(setTimeoutMock).toHaveBeenCalledTimes(2);
    expect(bootstrapBrowser.close).toHaveBeenCalledTimes(1);
    expect(handlerBrowser.close).toHaveBeenCalledTimes(1);
    expect(response.statusCode).toBe(200);
  });
});
