import { Test, TestingModule } from '@nestjs/testing';
import { PollsController } from './polls.controller';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { CreatePollDto } from './dto/create-poll.dto';
import { VotePollDto } from './dto/vote-poll.dto';
import { Poll } from './polls.interface';

describe('PollsController', () => {
  let controller: PollsController;
  let commandBus: jest.Mocked<CommandBus>;
  let queryBus: jest.Mocked<QueryBus>;

  beforeEach(async () => {
    const mockCommandBus = {
      execute: jest.fn(),
    };

    const mockQueryBus = {
      execute: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [PollsController],
      providers: [
        {
          provide: CommandBus,
          useValue: mockCommandBus,
        },
        {
          provide: QueryBus,
          useValue: mockQueryBus,
        },
      ],
    }).compile();

    controller = module.get<PollsController>(PollsController);
    commandBus = module.get(CommandBus);
    queryBus = module.get(QueryBus);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('createPoll', () => {
    it('should create a poll and return success response', async () => {
      const createPollDto: CreatePollDto = {
        name: 'Test Poll',
        options: ['Option 1', 'Option 2'],
      };

      const commandResult = { id: 'generated-poll-id' };
      commandBus.execute.mockResolvedValue(commandResult);

      const result = await controller.createPoll(createPollDto);

      expect(commandBus.execute).toHaveBeenCalledWith(
        expect.objectContaining({
          createPollDto,
        })
      );
      expect(result).toEqual({
        message: 'Poll created',
        pollId: 'generated-poll-id',
      });
    });

    it('should handle different poll data', async () => {
      const testCases = [
        {
          name: 'Simple Poll',
          options: ['Yes', 'No'],
          expectedId: 'poll-1',
        },
        {
          name: 'Complex Poll',
          options: ['A', 'B', 'C', 'D'],
          expectedId: 'poll-2',
        },
      ];

      for (const { name, options, expectedId } of testCases) {
        const dto: CreatePollDto = { name, options };
        const commandResult = { id: expectedId };
        commandBus.execute.mockResolvedValue(commandResult);

        const result = await controller.createPoll(dto);

        expect(result).toEqual({
          message: 'Poll created',
          pollId: expectedId,
        });
      }
    });
  });

  describe('getPoll', () => {
    it('should get a poll by id', async () => {
      const pollId = 'test-poll-id';
      const mockPoll: Poll = {
        id: pollId,
        name: 'Test Poll',
        createdAt: new Date(),
        options: [
          { option: 'Option 1', votes: 5 },
          { option: 'Option 2', votes: 3 },
        ],
        ended: false,
      };

      queryBus.execute.mockResolvedValue(mockPoll);

      const result = await controller.getPoll(pollId);

      expect(queryBus.execute).toHaveBeenCalledWith(
        expect.objectContaining({
          id: pollId,
        })
      );
      expect(result).toBe(mockPoll);
    });

    it('should handle different poll IDs', async () => {
      const testCases = [
        'poll-123',
        'abc-def-ghi',
        'very-long-poll-identifier',
      ];

      for (const pollId of testCases) {
        const mockPoll: Poll = {
          id: pollId,
          name: 'Test Poll',
          createdAt: new Date(),
          options: [{ option: 'Test', votes: 0 }],
          ended: false,
        };

        queryBus.execute.mockResolvedValue(mockPoll);

        const result = await controller.getPoll(pollId);

        expect(result.id).toBe(pollId);
      }
    });

    it('should propagate exceptions from query bus', async () => {
      const pollId = 'non-existent';
      const error = new Error('Poll not found');
      queryBus.execute.mockRejectedValue(error);

      await expect(controller.getPoll(pollId)).rejects.toThrow(error);
    });
  });

  describe('votePoll', () => {
    it('should vote on a poll and return success response', async () => {
      const pollId = 'test-poll-id';
      const votePollDto: VotePollDto = {
        option: 'Option 1',
      };

      commandBus.execute.mockResolvedValue(undefined);

      const result = await controller.votePoll(pollId, votePollDto);

      expect(commandBus.execute).toHaveBeenCalledWith(
        expect.objectContaining({
          pollId,
          option: 'Option 1',
        })
      );
      expect(result).toEqual({
        message: 'Vote registered',
      });
    });

    it('should handle different poll IDs and options', async () => {
      const testCases = [
        { pollId: 'poll-1', option: 'Yes' },
        { pollId: 'poll-2', option: 'No' },
        { pollId: 'poll-3', option: 'Maybe' },
      ];

      for (const { pollId, option } of testCases) {
        const dto: VotePollDto = { option };
        commandBus.execute.mockResolvedValue(undefined);

        const result = await controller.votePoll(pollId, dto);

        expect(commandBus.execute).toHaveBeenCalledWith(
          expect.objectContaining({
            pollId,
            option,
          })
        );
        expect(result).toEqual({
          message: 'Vote registered',
        });
      }
    });

    it('should propagate exceptions from command bus', async () => {
      const pollId = 'invalid-poll';
      const votePollDto: VotePollDto = { option: 'Invalid Option' };

      const error = new Error('Invalid vote');
      commandBus.execute.mockRejectedValue(error);

      await expect(controller.votePoll(pollId, votePollDto)).rejects.toThrow(error);
    });
  });
});
