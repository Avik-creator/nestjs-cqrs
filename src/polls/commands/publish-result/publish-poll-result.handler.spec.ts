import { Test, TestingModule } from '@nestjs/testing';
import { PublishPollResultHandler } from './publish-poll-result.handler';
import { PublishPollResultCommand } from './publish-poll-result.command';

describe('PublishPollResultHandler', () => {
  let handler: PublishPollResultHandler;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [PublishPollResultHandler],
    }).compile();

    handler = module.get<PublishPollResultHandler>(PublishPollResultHandler);
  });

  it('should be defined', () => {
    expect(handler).toBeDefined();
  });

  describe('execute', () => {
    it('should execute publish poll result command and return true', async () => {
      const pollId = 'test-poll-id';
      const command = new PublishPollResultCommand(pollId);

      const result = await handler.execute(command);

      expect(result).toBe(true);
    });

    it('should handle different poll IDs', async () => {
      const testCases = [
        'poll-1',
        'poll-2',
        'poll-abc-123',
        'very-long-poll-id-with-dashes-and-numbers-12345',
      ];

      for (const pollId of testCases) {
        const command = new PublishPollResultCommand(pollId);
        const result = await handler.execute(command);
        expect(result).toBe(true);
      }
    });

    it('should always return true regardless of pollId', async () => {
      const command1 = new PublishPollResultCommand('existing-poll');
      const command2 = new PublishPollResultCommand('non-existing-poll');
      const command3 = new PublishPollResultCommand('');

      const result1 = await handler.execute(command1);
      const result2 = await handler.execute(command2);
      const result3 = await handler.execute(command3);

      expect(result1).toBe(true);
      expect(result2).toBe(true);
      expect(result3).toBe(true);
    });

    it('should handle concurrent executions', async () => {
      const pollIds = ['poll-a', 'poll-b', 'poll-c'];

      const promises = pollIds.map(pollId => {
        const command = new PublishPollResultCommand(pollId);
        return handler.execute(command);
      });

      const results = await Promise.all(promises);

      results.forEach(result => {
        expect(result).toBe(true);
      });
    });
  });
});