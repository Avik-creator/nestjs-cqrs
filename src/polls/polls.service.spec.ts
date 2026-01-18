import { Test, TestingModule } from '@nestjs/testing';
import { PollsService } from './polls.service';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { Poll } from './polls.interface';

describe('PollsService', () => {
  let service: PollsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [PollsService],
    }).compile();

    service = module.get<PollsService>(PollsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findPollById', () => {
    it('should return the poll with the given id', () => {
      const result = service.findPollById('1');
      expect(result).toBeDefined();
      expect(result?.id).toBe('1');
      expect(result?.name).toBe('favorite frontend framework?');
    });

    it('should return undefined for non-existent poll', () => {
      const result = service.findPollById('non-existent');
      expect(result).toBeUndefined();
    });
  });

  describe('savePoll', () => {
    it('should save a poll and return it', () => {
      const newPoll: Poll = {
        id: 'test-id',
        name: 'Test Poll',
        createdAt: new Date(),
        options: [
          { option: 'Option 1', votes: 0 },
          { option: 'Option 2', votes: 0 },
        ],
        ended: false,
      };

      const result = service.savePoll(newPoll);

      expect(result).toBe(newPoll);

      // Verify it was actually saved
      const retrieved = service.findPollById('test-id');
      expect(retrieved).toBe(newPoll);
    });

    it('should add poll to the polls array', () => {
      const initialLength = service['polls'].length;

      const newPoll: Poll = {
        id: 'test-id-2',
        name: 'Test Poll 2',
        createdAt: new Date(),
        options: [{ option: 'Option 1', votes: 0 }],
        ended: false,
      };

      service.savePoll(newPoll);

      expect(service['polls']).toHaveLength(initialLength + 1);
    });
  });

  describe('votePoll', () => {
    it('should increment vote count for valid poll and option', () => {
      const pollId = '1';
      const option = 'React';

      const result = service.votePoll(pollId, option);

      expect(result).toBeDefined();
      expect(result.id).toBe(pollId);

      const votedOption = result.options.find(opt => opt.option === option);
      expect(votedOption?.votes).toBe(1);
    });

    it('should throw NotFoundException for non-existent poll', () => {
      expect(() => {
        service.votePoll('non-existent', 'Some Option');
      }).toThrow(NotFoundException);
    });

    it('should throw BadRequestException for invalid option', () => {
      expect(() => {
        service.votePoll('1', 'Invalid Option');
      }).toThrow(BadRequestException);
    });

    it('should handle multiple votes on the same option', () => {
      const pollId = '1';
      const option = 'Vue';

      service.votePoll(pollId, option);
      service.votePoll(pollId, option);

      const poll = service.findPollById(pollId);
      const votedOption = poll?.options.find(opt => opt.option === option);
      expect(votedOption?.votes).toBe(2);
    });

    it('should handle votes on different options', () => {
      const pollId = '1';

      service.votePoll(pollId, 'Angular');
      service.votePoll(pollId, 'React');

      const poll = service.findPollById(pollId);
      const angularOption = poll?.options.find(opt => opt.option === 'Angular');
      const reactOption = poll?.options.find(opt => opt.option === 'React');

      expect(angularOption?.votes).toBe(1);
      expect(reactOption?.votes).toBe(1);
    });
  });

  describe('initial data', () => {
    it('should have one default poll', () => {
      const polls = service['polls'];
      expect(polls).toHaveLength(1);
      expect(polls[0].id).toBe('1');
      expect(polls[0].name).toBe('favorite frontend framework?');
      expect(polls[0].options).toHaveLength(3);
      expect(polls[0].ended).toBe(false);
    });

    it('should have correct default poll options', () => {
      const poll = service.findPollById('1');
      expect(poll?.options).toEqual([
        { option: 'Angular', votes: 0 },
        { option: 'Vue', votes: 0 },
        { option: 'React', votes: 0 },
      ]);
    });
  });
});
