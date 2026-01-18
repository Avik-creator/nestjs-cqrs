import { Test, TestingModule } from '@nestjs/testing';
import { CreatePollHandler } from './create-poll.handler';
import { CreatePollCommand } from './create-poll.command';
import { PollsService } from '../../polls.service';
import { EventBus } from '@nestjs/cqrs';
import { PollCreatedEvent } from '../../events/poll-created/poll-created.event';
import { CreatePollDto } from '../../dto/create-poll.dto';

describe('CreatePollHandler', () => {
  let handler: CreatePollHandler;
  let pollsService: jest.Mocked<PollsService>;
  let eventBus: jest.Mocked<EventBus>;

  beforeEach(async () => {
    const mockPollsService = {
      savePoll: jest.fn(),
    };

    const mockEventBus = {
      publish: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CreatePollHandler,
        {
          provide: PollsService,
          useValue: mockPollsService,
        },
        {
          provide: EventBus,
          useValue: mockEventBus,
        },
      ],
    }).compile();

    handler = module.get<CreatePollHandler>(CreatePollHandler);
    pollsService = module.get(PollsService);
    eventBus = module.get(EventBus);

    // Mock crypto.randomUUID
    jest.spyOn(crypto, 'randomUUID').mockReturnValue('550e8400-e29b-41d4-a716-446655440000');
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('should be defined', () => {
    expect(handler).toBeDefined();
  });

  describe('execute', () => {
    it('should create a poll and return its id', async () => {
      const createPollDto: CreatePollDto = {
        name: 'Test Poll',
        options: ['Option 1', 'Option 2', 'Option 3'],
      };

      const command = new CreatePollCommand(createPollDto);

      const mockPoll = {
        id: '550e8400-e29b-41d4-a716-446655440000',
        name: 'Test Poll',
        createdAt: new Date(),
        options: [
          { id: '550e8400-e29b-41d4-a716-446655440000-0', pollId: '550e8400-e29b-41d4-a716-446655440000', option: 'Option 1', votes: 0 },
          { id: '550e8400-e29b-41d4-a716-446655440000-1', pollId: '550e8400-e29b-41d4-a716-446655440000', option: 'Option 2', votes: 0 },
          { id: '550e8400-e29b-41d4-a716-446655440000-2', pollId: '550e8400-e29b-41d4-a716-446655440000', option: 'Option 3', votes: 0 },
        ],
        ended: false,
      };

      pollsService.savePoll.mockResolvedValue(mockPoll as any);

      const result = await handler.execute(command);

      expect(result).toEqual({ id: '550e8400-e29b-41d4-a716-446655440000' });
      expect(pollsService.savePoll).toHaveBeenCalledWith(
        expect.objectContaining({
          id: expect.any(String),
          name: 'Test Poll',
          options: ['Option 1', 'Option 2', 'Option 3'],
          ended: false,
        })
      );
    });

    it('should publish PollCreatedEvent after saving poll', async () => {
      const createPollDto: CreatePollDto = {
        name: 'Another Test Poll',
        options: ['A', 'B'],
      };

      const command = new CreatePollCommand(createPollDto);

      const mockPoll = {
        id: '550e8400-e29b-41d4-a716-446655440000',
        name: 'Another Test Poll',
        createdAt: new Date(),
        options: [
          { id: '550e8400-e29b-41d4-a716-446655440000-0', pollId: '550e8400-e29b-41d4-a716-446655440000', option: 'A', votes: 0 },
          { id: '550e8400-e29b-41d4-a716-446655440000-1', pollId: '550e8400-e29b-41d4-a716-446655440000', option: 'B', votes: 0 },
        ],
        ended: false,
      };

      pollsService.savePoll.mockResolvedValue(mockPoll as any);

      await handler.execute(command);

      expect(eventBus.publish).toHaveBeenCalledWith(
        new PollCreatedEvent('550e8400-e29b-41d4-a716-446655440000')
      );
    });

    it('should handle polls with single option', async () => {
      const createPollDto: CreatePollDto = {
        name: 'Single Option Poll',
        options: ['Only Option'],
      };

      const command = new CreatePollCommand(createPollDto);

      const mockPoll = {
        id: '550e8400-e29b-41d4-a716-446655440000',
        name: 'Single Option Poll',
        createdAt: new Date(),
        options: [{ id: '550e8400-e29b-41d4-a716-446655440000-0', pollId: '550e8400-e29b-41d4-a716-446655440000', option: 'Only Option', votes: 0 }],
        ended: false,
      };

      pollsService.savePoll.mockResolvedValue(mockPoll as any);

      const result = await handler.execute(command);

      expect(result).toEqual({ id: '550e8400-e29b-41d4-a716-446655440000' });
      expect(pollsService.savePoll).toHaveBeenCalledWith(
        expect.objectContaining({
          options: ['Only Option'],
        })
      );
    });

    it('should generate unique IDs for different polls', async () => {
      const createPollDto1: CreatePollDto = {
        name: 'Poll 1',
        options: ['Option A'],
      };

      const createPollDto2: CreatePollDto = {
        name: 'Poll 2',
        options: ['Option B'],
      };

      const command1 = new CreatePollCommand(createPollDto1);
      const command2 = new CreatePollCommand(createPollDto2);

      // Mock different UUIDs for each call
      const uuidSpy = jest.spyOn(crypto, 'randomUUID');
      uuidSpy.mockReturnValueOnce('550e8400-e29b-41d4-a716-446655440001').mockReturnValueOnce('550e8400-e29b-41d4-a716-446655440002');

      const mockPoll1 = {
        id: '550e8400-e29b-41d4-a716-446655440001',
        name: 'Poll 1',
        createdAt: new Date(),
        options: [{ id: '550e8400-e29b-41d4-a716-446655440001-0', pollId: '550e8400-e29b-41d4-a716-446655440001', option: 'Option A', votes: 0 }],
        ended: false,
      };

      const mockPoll2 = {
        id: '550e8400-e29b-41d4-a716-446655440002',
        name: 'Poll 2',
        createdAt: new Date(),
        options: [{ id: '550e8400-e29b-41d4-a716-446655440002-0', pollId: '550e8400-e29b-41d4-a716-446655440002', option: 'Option B', votes: 0 }],
        ended: false,
      };

      pollsService.savePoll.mockResolvedValueOnce(mockPoll1 as any).mockResolvedValueOnce(mockPoll2 as any);

      const result1 = await handler.execute(command1);
      const result2 = await handler.execute(command2);

      expect(result1.id).toBe('550e8400-e29b-41d4-a716-446655440001');
      expect(result2.id).toBe('550e8400-e29b-41d4-a716-446655440002');
      expect(result1.id).not.toBe(result2.id);
    });
  });
});