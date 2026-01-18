import { Test, TestingModule } from '@nestjs/testing';
import { PollCreatedHandler } from './poll-created.handler';
import { PollCreatedEvent } from './poll-created.event';

describe('PollCreatedHandler', () => {
  let handler: PollCreatedHandler;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [PollCreatedHandler],
    }).compile();

    handler = module.get<PollCreatedHandler>(PollCreatedHandler);
  });

  it('should be defined', () => {
    expect(handler).toBeDefined();
  });

  describe('handle', () => {
    it('should handle PollCreatedEvent', () => {
      const pollId = 'test-poll-id';
      const event = new PollCreatedEvent(pollId);

      // Mock console.log to verify it's called
      const consoleSpy = jest.spyOn(console, 'log').mockImplementation();

      handler.handle(event);

      expect(consoleSpy).toHaveBeenCalledWith(`[EVENT] Poll created: ${pollId}`);

      consoleSpy.mockRestore();
    });

    it('should handle different poll IDs', () => {
      const testCases = [
        'poll-1',
        'poll-2',
        'abc-123-def',
        'very-long-poll-identifier-12345',
      ];

      const consoleSpy = jest.spyOn(console, 'log').mockImplementation();

      testCases.forEach(pollId => {
        const event = new PollCreatedEvent(pollId);
        handler.handle(event);
        expect(consoleSpy).toHaveBeenCalledWith(`[EVENT] Poll created: ${pollId}`);
      });

      // Should be called once for each test case
      expect(consoleSpy).toHaveBeenCalledTimes(testCases.length);

      consoleSpy.mockRestore();
    });

    it('should handle empty string poll ID', () => {
      const pollId = '';
      const event = new PollCreatedEvent(pollId);

      const consoleSpy = jest.spyOn(console, 'log').mockImplementation();

      handler.handle(event);

      expect(consoleSpy).toHaveBeenCalledWith(`[EVENT] Poll created: ${pollId}`);

      consoleSpy.mockRestore();
    });
  });
});