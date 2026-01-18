import { Test, TestingModule } from '@nestjs/testing';
import { VotePollHandler } from './vote-poll.handler';
import { VotePollCommand } from './vote-poll.command';
import { PollsService } from '../../polls.service';
import { EventPublisher } from '@nestjs/cqrs';
import { PollVotedEvent } from './poll-votes.event';
import { Poll } from '../../entities/poll.entity';

describe('VotePollHandler', () => {
  let handler: VotePollHandler;
  let pollsService: jest.Mocked<PollsService>;
  let publisher: jest.Mocked<EventPublisher>;

  beforeEach(async () => {
    const mockPollsService = {
      votePoll: jest.fn(),
    };

    const mockPublisher = {
      mergeObjectContext: jest.fn().mockReturnThis(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        VotePollHandler,
        {
          provide: PollsService,
          useValue: mockPollsService,
        },
        {
          provide: EventPublisher,
          useValue: mockPublisher,
        },
      ],
    }).compile();

    handler = module.get<VotePollHandler>(VotePollHandler);
    pollsService = module.get(PollsService);
    publisher = module.get(EventPublisher);
  });

  it('should be defined', () => {
    expect(handler).toBeDefined();
  });

  describe('execute', () => {
    it('should vote on a poll and publish event', async () => {
      const pollId = 'test-poll-id';
      const option = 'Test Option';
      const command = new VotePollCommand(pollId, option);

      const mockPoll: Poll = {
        id: pollId,
        name: 'Test Poll',
        createdAt: new Date(),
        ended: false,
        options: [],
      };

      // Create proper PollOption entity with required properties
      mockPoll.options = [{
        id: `${pollId}-0`,
        pollId: pollId,
        option: 'Test Option',
        votes: 1,
        poll: mockPoll,
      }];

      pollsService.votePoll.mockResolvedValue({ success: true, poll: mockPoll });

      await handler.execute(command);

      expect(pollsService.votePoll).toHaveBeenCalledWith(pollId, option);
      expect(publisher.mergeObjectContext).toHaveBeenCalledWith(handler);
    });

    it('should publish PollVotedEvent with correct pollId', async () => {
      const pollId = 'specific-poll-id';
      const option = 'Chosen Option';
      const command = new VotePollCommand(pollId, option);

      const mockPoll: Poll = {
        id: pollId,
        name: 'Specific Poll',
        createdAt: new Date(),
        ended: false,
        options: [],
      };

      // Create proper PollOption entity with required properties
      mockPoll.options = [{
        id: `${pollId}-0`,
        pollId: pollId,
        option: 'Chosen Option',
        votes: 1,
        poll: mockPoll,
      }];

      pollsService.votePoll.mockResolvedValue({ success: true, poll: mockPoll });

      // Spy on the commit method
      const commitSpy = jest.fn();
      (handler as any).commit = commitSpy;

      // Spy on the apply method
      const applySpy = jest.fn();
      (handler as any).apply = applySpy;

      await handler.execute(command);

      expect(applySpy).toHaveBeenCalledWith(new PollVotedEvent(pollId));
      expect(commitSpy).toHaveBeenCalled();
    });

    it('should handle different poll IDs and options', async () => {
      const testCases = [
        { pollId: 'poll-1', option: 'Option A' },
        { pollId: 'poll-2', option: 'Option B' },
        { pollId: 'poll-3', option: 'Option C' },
      ];

      for (const { pollId, option } of testCases) {
        const command = new VotePollCommand(pollId, option);
        const mockPoll: Poll = {
          id: pollId,
          name: `Poll ${pollId}`,
          createdAt: new Date(),
          ended: false,
          options: [],
        };

        // Create proper PollOption entity with required properties
        mockPoll.options = [{
          id: `${pollId}-0`,
          pollId: pollId,
          option: option,
          votes: 1,
          poll: mockPoll,
        }];

        pollsService.votePoll.mockResolvedValue({ success: true, poll: mockPoll });

        await handler.execute(command);

        expect(pollsService.votePoll).toHaveBeenCalledWith(pollId, option);
      }
    });

    it('should propagate exceptions from pollsService', async () => {
      const pollId = 'invalid-poll';
      const option = 'Invalid Option';
      const command = new VotePollCommand(pollId, option);

      const error = new Error('Poll service error');
      pollsService.votePoll.mockImplementation(() => {
        throw error;
      });

      await expect(handler.execute(command)).rejects.toThrow(error);
      expect(pollsService.votePoll).toHaveBeenCalledWith(pollId, option);
    });
  });

  describe('constructor', () => {
    it('should merge object context with publisher', () => {
      expect(publisher.mergeObjectContext).toHaveBeenCalledWith(handler);
    });
  });
});