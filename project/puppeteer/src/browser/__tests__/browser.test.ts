import type { Browser, Page } from 'puppeteer-core';
import { launchBrowser, launchSinglePage } from '../browser';

jest.mock('puppeteer-core', () => ({
  __esModule: true,
  default: {
    launch: jest.fn(),
    defaultArgs: jest.fn().mockReturnValue(['--default-arg']),
  },
}));

jest.mock('@sparticuz/chromium', () => ({
  __esModule: true,
  default: {
    args: ['--no-sandbox', '--disable-dev-shm-usage'],
    defaultViewport: { width: 1280, height: 720 },
    executablePath: jest.fn(),
    setHeadlessMode: true,
    setGraphicsMode: false,
  },
}));

jest.mock('../../helpers', () => ({
  __esModule: true,
  logStep: jest.fn(),
}));

const puppeteerModule = jest.requireMock('puppeteer-core').default as {
  launch: jest.Mock<Promise<Browser>, [object]>;
  defaultArgs: jest.Mock<string[], [object]>;
};
const mockLaunch = puppeteerModule.launch;
const mockDefaultArgs = puppeteerModule.defaultArgs;

const chromiumModule = jest.requireMock('@sparticuz/chromium').default as {
  args: string[];
  defaultViewport: { width: number; height: number };
  executablePath: jest.Mock<Promise<string>, []>;
  setHeadlessMode: boolean;
  setGraphicsMode: boolean;
};
const chromiumExecutablePathMock = chromiumModule.executablePath;

const helpersModule = jest.requireMock('../../helpers') as {
  logStep: jest.Mock;
};
const logStepMock = helpersModule.logStep;

type MockPage = Pick<Page, 'on'> & {
  on: jest.Mock;
};

type MockBrowser = Pick<Browser, 'newPage' | 'close'> & {
  newPage: jest.Mock<Promise<MockPage>, []>;
  close: jest.Mock<Promise<void>, []>;
};

const mockBrowser: MockBrowser = {
  newPage: jest.fn(),
  close: jest.fn(),
};

describe('launchBrowser', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockBrowser.newPage.mockReset();
    mockBrowser.close.mockReset();
    mockLaunch.mockResolvedValue(mockBrowser as unknown as Browser);
    chromiumExecutablePathMock.mockResolvedValue('/opt/chrome');
  });

  it('launches a local Chrome instance in development mode', async () => {
    const browser = await launchBrowser(false);

    expect(mockDefaultArgs).not.toHaveBeenCalled();
    expect(chromiumExecutablePathMock).not.toHaveBeenCalled();
    expect(mockLaunch).toHaveBeenCalledWith({
      args: [],
      defaultViewport: chromiumModule.defaultViewport,
      executablePath: '/usr/bin/google-chrome',
      headless: false,
    });
    expect(browser).toBe(mockBrowser);
    expect(logStepMock).toHaveBeenCalledWith('Browser launch', expect.any(Number));
  });

  it('launches with bundled Chromium when running in production', async () => {
    const shellArgs = ['--foo', '--bar'];
    mockDefaultArgs.mockReturnValue(shellArgs);
    chromiumExecutablePathMock.mockResolvedValue('/var/task/chrome');

    await launchBrowser(true);

    expect(mockDefaultArgs).toHaveBeenCalledWith({
      args: chromiumModule.args,
      headless: 'shell',
    });
    expect(chromiumExecutablePathMock).toHaveBeenCalledTimes(1);
    expect(mockLaunch).toHaveBeenCalledWith({
      args: shellArgs,
      defaultViewport: chromiumModule.defaultViewport,
      executablePath: '/var/task/chrome',
      headless: 'shell',
    });
  });
});

describe('launchSinglePage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockBrowser.newPage.mockReset();
    mockBrowser.close.mockReset();
    mockLaunch.mockResolvedValue(mockBrowser as unknown as Browser);
  });

  it('opens a new page and accepts dialogs automatically', async () => {
    const mockPage: MockPage = {
      on: jest.fn(),
    };
    mockBrowser.newPage.mockResolvedValue(mockPage);

    const result = await launchSinglePage(true);

    expect(mockLaunch).toHaveBeenCalledTimes(1);
    expect(mockBrowser.newPage).toHaveBeenCalledTimes(1);
    expect(mockPage.on).toHaveBeenCalledWith('dialog', expect.any(Function));

    const [, onDialogCallback] = mockPage.on.mock.calls[0];
    const mockDialog = { accept: jest.fn() };
    await onDialogCallback(mockDialog);

    expect(mockDialog.accept).toHaveBeenCalledTimes(1);
    expect(result.browser).toBe(mockBrowser);
    expect(result.page).toBe(mockPage);
  });
});
