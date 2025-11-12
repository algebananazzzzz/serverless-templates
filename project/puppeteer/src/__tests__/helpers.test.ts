import { logStep } from '../helpers';

describe('logStep', () => {
  beforeEach(() => {
    jest.spyOn(console, 'log').mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('logs the label with the elapsed duration in milliseconds', () => {
    const performanceSpy = jest.spyOn(performance, 'now').mockReturnValue(1500);

    logStep('Warm up', 1000);

    expect(performanceSpy).toHaveBeenCalledTimes(1);
    expect(console.log).toHaveBeenCalledWith('✅ Warm up completed in 500 ms');
  });
});
