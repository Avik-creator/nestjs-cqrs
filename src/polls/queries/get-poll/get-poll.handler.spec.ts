import { Test, TestingModule } from '@nestjs/testing';
import { GetPollHandler } from './get-poll.handler';
import { GetPollQuery } from './get-poll.query';
import { PollsService } from '../../polls.service';
import { NotFoundException } from '@nestjs/common';
import { Poll } from '../../polls.interface';

describe('GetPollHandler', () => {
  let handler: GetPollHandler;
  let pollsService: jest.Mocked<PollsService>;

  beforeEach(async () => {
    const mockPollsService = {
      findPollById: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GetPollHandler,
        {
          provide: PollsService,
          useValue: mockPollsService,
        },
      ],
    }).compile();

    handler = module.get<GetPollHandler>(GetPollHandler);
    pollsService = module.get(PollsService);
  });

  it('should be defined', () => {
    expect(handler).toBeDefined();
  });

  describe('execute', () => {
    it('should return the poll when found', async () => {
      const mockPoll: Poll = {
        id: 'test-id',
        name: 'Test Poll',
        createdAt: new Date(),
        options: [
          { option: 'Option 1', votes: 5 },
          { option: 'Option 2', votes: 3 },
        ],
        ended: false,
      };

      pollsService.findPollById.mockReturnValue(mockPoll);

      const query = new GetPollQuery('test-id');
      const result = await handler.execute(query);

      expect(result).toBe(mockPoll);
      expect(pollsService.findPollById).toHaveBeenCalledWith('test-id');
    });

    it('should throw NotFoundException when poll is not found', async () => {
      pollsService.findPollById.mockReturnValue(undefined);

      const query = new GetPollQuery('non-existent-id');

      await expect(handler.execute(query)).rejects.toThrow(NotFoundException);
      expect(pollsService.findPollById).toHaveBeenCalledWith('non-existent-id');
    });

    it('should throw NotFoundException with correct message', async () => {
      pollsService.findPollById.mockReturnValue(undefined);

      const query = new GetPollQuery('missing-poll');

      await expect(handler.execute(query)).rejects.toThrow(
        'Poll missing-poll not found'
      );
    });

    it('should handle polls with different IDs correctly', async () => {
      const poll1: Poll = {
        id: 'poll-1',
        name: 'First Poll',
        createdAt: new Date(),
        options: [{ option: 'A', votes: 0 }],
        ended: false,
      };

      const poll2: Poll = {
        id: 'poll-2',
        name: 'Second Poll',
        createdAt: new Date(),
        options: [{ option: 'B', votes: 0 }],
        ended: false,
      };

      pollsService.findPollById.mockImplementation((id) => {
        if (id === 'poll-1') return poll1;
        if (id === 'poll-2') return poll2;
        return undefined;
      });

      const query1 = new GetPollQuery('poll-1');
      const result1 = await handler.execute(query1);
      expect(result1).toBe(poll1);

      const query2 = new GetPollQuery('poll-2');
      const result2 = await handler.execute(query2);
      expect(result2).toBe(poll2);
    });

    it('should return poll with ended status', async () => {
      const endedPoll: Poll = {
        id: 'ended-poll',
        name: 'Ended Poll',
        createdAt: new Date(),
        options: [
          { option: 'Yes', votes: 10 },
          { option: 'No', votes: 5 },
        ],
        ended: true,
      };

      pollsService.findPollById.mockReturnValue(endedPoll);

      const query = new GetPollQuery('ended-poll');
      const result = await handler.execute(query);

      expect(result).toBe(endedPoll);
      expect(result.ended).toBe(true);
    });
  });
});