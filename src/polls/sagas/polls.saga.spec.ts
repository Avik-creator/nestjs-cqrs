import { Test, TestingModule } from '@nestjs/testing';
import { PollsSaga } from './polls.saga';
import { PollVotedEvent } from '../commands/vote-poll/poll-votes.event';
import { PublishPollResultCommand } from '../commands/publish-result/publish-poll-result.command';
import { of } from 'rxjs';

describe('PollsSaga', () => {
  let saga: PollsSaga;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [PollsSaga],
    }).compile();

    saga = module.get<PollsSaga>(PollsSaga);
  });

  it('should be defined', () => {
    expect(saga).toBeDefined();
  });

  describe('onVote', () => {
    it('should transform PollVotedEvent to PublishPollResultCommand', (done) => {
      const pollId = 'test-poll-id';
      const event = new PollVotedEvent(pollId);
      const events$ = of(event);

      const consoleSpy = jest.spyOn(console, 'log').mockImplementation();

      const saga$ = saga.onVote(events$);

      saga$.subscribe({
        next: (command) => {
          expect(command).toBeInstanceOf(PublishPollResultCommand);
          expect(command.pollId).toBe(pollId);
          expect(consoleSpy).toHaveBeenCalledWith(`[SAGA] Detected vote on poll ${pollId}`);
        },
        complete: () => {
          consoleSpy.mockRestore();
          done();
        },
      });
    });

    it('should handle multiple PollVotedEvents', (done) => {
      const pollIds = ['poll-1', 'poll-2', 'poll-3'];
      const events = pollIds.map(id => new PollVotedEvent(id));
      const events$ = of(...events);

      const consoleSpy = jest.spyOn(console, 'log').mockImplementation();
      let commandCount = 0;

      const saga$ = saga.onVote(events$);

      saga$.subscribe({
        next: (command) => {
          expect(command).toBeInstanceOf(PublishPollResultCommand);
          expect(pollIds).toContain(command.pollId);
          commandCount++;
        },
        complete: () => {
          expect(commandCount).toBe(pollIds.length);
          expect(consoleSpy).toHaveBeenCalledTimes(pollIds.length);
          consoleSpy.mockRestore();
          done();
        },
      });
    });

    it('should only react to PollVotedEvent', (done) => {
      // Create a mock event that is not PollVotedEvent
      const otherEvent = { type: 'OtherEvent', data: 'test' };
      const events$ = of(otherEvent as any);

      const consoleSpy = jest.spyOn(console, 'log').mockImplementation();

      const saga$ = saga.onVote(events$);

      let emittedCount = 0;
      saga$.subscribe({
        next: () => {
          emittedCount++;
        },
        complete: () => {
          // Should not emit anything for non-PollVotedEvent
          expect(emittedCount).toBe(0);
          expect(consoleSpy).not.toHaveBeenCalled();
          consoleSpy.mockRestore();
          done();
        },
      });
    });

    it('should handle empty observable', (done) => {
      const events$ = of();

      const consoleSpy = jest.spyOn(console, 'log').mockImplementation();

      const saga$ = saga.onVote(events$);

      let emittedCount = 0;
      saga$.subscribe({
        next: () => {
          emittedCount++;
        },
        complete: () => {
          expect(emittedCount).toBe(0);
          expect(consoleSpy).not.toHaveBeenCalled();
          consoleSpy.mockRestore();
          done();
        },
      });
    });

    it('should log correct message for each vote event', (done) => {
      const pollId = 'special-poll-id';
      const event = new PollVotedEvent(pollId);
      const events$ = of(event);

      const consoleSpy = jest.spyOn(console, 'log').mockImplementation();

      const saga$ = saga.onVote(events$);

      saga$.subscribe({
        next: (command) => {
          expect(consoleSpy).toHaveBeenCalledWith(`[SAGA] Detected vote on poll ${pollId}`);
          expect(consoleSpy).toHaveBeenCalledTimes(1);
        },
        complete: () => {
          consoleSpy.mockRestore();
          done();
        },
      });
    });
  });
});