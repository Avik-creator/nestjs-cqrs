import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PollsService } from './polls.service';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { Poll } from './entities/poll.entity';
import { PollOption } from './entities/poll-option.entity';

describe('PollsService', () => {
  let service: PollsService;
  let pollRepository: jest.Mocked<Repository<Poll>>;
  let pollOptionRepository: jest.Mocked<Repository<PollOption>>;

  beforeEach(async () => {
    const mockPollRepository = {
      create: jest.fn(),
      save: jest.fn(),
      findOne: jest.fn(),
    };

    const mockPollOptionRepository = {
      create: jest.fn(),
      save: jest.fn(),
      update: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PollsService,
        {
          provide: getRepositoryToken(Poll),
          useValue: mockPollRepository,
        },
        {
          provide: getRepositoryToken(PollOption),
          useValue: mockPollOptionRepository,
        },
      ],
    }).compile();

    service = module.get<PollsService>(PollsService);
    pollRepository = module.get(getRepositoryToken(Poll));
    pollOptionRepository = module.get(getRepositoryToken(PollOption));
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findPollById', () => {
    it('should return the poll with the given id', async () => {
      const mockPoll: any = {
        id: '1',
        name: 'favorite frontend framework?',
        createdAt: new Date(),
        ended: false,
        options: [],
      };

      // Create options with proper poll reference
      mockPoll.options = [
        { id: '1-angular', pollId: '1', option: 'Angular', votes: 0, poll: mockPoll },
        { id: '1-vue', pollId: '1', option: 'Vue', votes: 0, poll: mockPoll },
        { id: '1-react', pollId: '1', option: 'React', votes: 0, poll: mockPoll },
      ];

      pollRepository.findOne.mockResolvedValue(mockPoll);

      const result = await service.findPollById('1');

      expect(result).toBeDefined();
      expect(result?.id).toBe('1');
      expect(result?.name).toBe('favorite frontend framework?');
      expect(pollRepository.findOne).toHaveBeenCalledWith({
        where: { id: '1' },
        relations: ['options'],
      });
    });

    it('should return null for non-existent poll', async () => {
      pollRepository.findOne.mockResolvedValue(null);

      const result = await service.findPollById('non-existent');
      expect(result).toBeNull();
    });
  });

  describe('savePoll', () => {
    it('should save a poll and return it', async () => {
      const pollData = {
        id: 'test-id',
        name: 'Test Poll',
        options: ['Option 1', 'Option 2'],
        ended: false,
      };

      const mockSavedPoll = {
        id: 'test-id',
        name: 'Test Poll',
        createdAt: new Date(),
        ended: false,
        options: [],
      };

      const mockPollWithOptions: any = {
        ...mockSavedPoll,
        options: [],
      };

      // Create options with proper poll reference
      mockPollWithOptions.options = [
        { id: 'test-id-0', pollId: 'test-id', option: 'Option 1', votes: 0, poll: mockPollWithOptions },
        { id: 'test-id-1', pollId: 'test-id', option: 'Option 2', votes: 0, poll: mockPollWithOptions },
      ];

      pollRepository.create.mockReturnValue(mockSavedPoll);
      pollRepository.save.mockResolvedValue(mockSavedPoll);
      pollOptionRepository.create.mockImplementation((data: any) => ({
        id: data.id || 'generated-id',
        pollId: data.pollId,
        option: data.option,
        votes: data.votes || 0,
        poll: mockPollWithOptions,
      }));
      pollOptionRepository.save.mockResolvedValue(mockPollWithOptions.options);
      pollRepository.findOne.mockResolvedValue(mockPollWithOptions);

      const result = await service.savePoll(pollData);

      expect(result).toEqual(mockPollWithOptions);
      expect(pollRepository.create).toHaveBeenCalledWith({
        id: 'test-id',
        name: 'Test Poll',
        ended: false,
      });
      expect(pollOptionRepository.create).toHaveBeenCalledTimes(2);
    });
  });

  describe('votePoll', () => {
    it('should increment vote count for valid poll and option', async () => {
      const pollId = '1';
      const option = 'React';

      const mockPoll: any = {
        id: '1',
        name: 'favorite frontend framework?',
        createdAt: new Date(),
        ended: false,
        options: [],
      };

      // Create options with proper poll reference
      mockPoll.options = [
        { id: '1-angular', pollId: '1', option: 'Angular', votes: 0, poll: mockPoll },
        { id: '1-vue', pollId: '1', option: 'Vue', votes: 0, poll: mockPoll },
        { id: '1-react', pollId: '1', option: 'React', votes: 0, poll: mockPoll },
      ];

      const updatedPoll: any = {
        ...mockPoll,
        options: [
          { id: '1-angular', pollId: '1', option: 'Angular', votes: 0, poll: mockPoll },
          { id: '1-vue', pollId: '1', option: 'Vue', votes: 0, poll: mockPoll },
          { id: '1-react', pollId: '1', option: 'React', votes: 1, poll: mockPoll },
        ],
      };

      // First call to find the poll
      pollRepository.findOne.mockResolvedValueOnce(mockPoll);
      // Second call to return the updated poll
      pollRepository.findOne.mockResolvedValueOnce(updatedPoll);

      const result = await service.votePoll(pollId, option);

      expect(result.success).toBe(true);
      expect(result.poll).toBeDefined();
      expect(result.poll!.id).toBe(pollId);
      expect(result.poll!.options.find(opt => opt.option === option)?.votes).toBe(1);
      expect(pollOptionRepository.update).toHaveBeenCalledWith(
        { id: '1-react' },
        { votes: 1 }
      );
    });

    it('should return error for non-existent poll', async () => {
      pollRepository.findOne.mockResolvedValue(null);

      const result = await service.votePoll('non-existent', 'Some Option');

      expect(result.success).toBe(false);
      expect(result.error).toBe('Poll not found');
    });

    it('should return error for invalid option', async () => {
      const mockPoll: any = {
        id: '1',
        name: 'Test Poll',
        createdAt: new Date(),
        ended: false,
        options: [{ id: '1-opt1', pollId: '1', option: 'Option 1', votes: 0, poll: {} }],
      };

      pollRepository.findOne.mockResolvedValue(mockPoll);

      const result = await service.votePoll('1', 'Invalid Option');

      expect(result.success).toBe(false);
      expect(result.error).toBe('Invalid option');
    });
  });
});
