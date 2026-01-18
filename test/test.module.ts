import { Module } from '@nestjs/common';
import { PollsController } from '../src/polls/polls.controller';
import { PollsService } from '../src/polls/polls.service';
import { AppController } from '../src/app.controller';
import { AppService } from '../src/app.service';
import { CqrsModule, CommandBus, QueryBus } from '@nestjs/cqrs';
import { NotFoundException, BadRequestException } from '@nestjs/common';
import { GetPollHandler } from '../src/polls/queries/get-poll/get-poll.handler';
import { CreatePollHandler } from '../src/polls/commands/create-poll/create-poll.handler';
import { VotePollHandler } from '../src/polls/commands/vote-poll/vote-poll.handler';
import { PollCreatedHandler } from '../src/polls/events/poll-created/poll-created.handler';
import { PollsSaga } from '../src/polls/sagas/polls.saga';
import { PublishPollResultHandler } from '../src/polls/commands/publish-result/publish-poll-result.handler';

// Mock storage for test polls
const mockPolls = new Map();

@Module({
  imports: [CqrsModule.forRoot()],
  controllers: [AppController, PollsController],
  providers: [
    AppService,
    GetPollHandler,
    CreatePollHandler,
    VotePollHandler,
    PublishPollResultHandler,
    PollCreatedHandler,
    PollsSaga,
    {
      provide: CommandBus,
      useValue: {
        execute: jest.fn().mockImplementation((command) => {
          if (command.constructor.name === 'CreatePollCommand') {
            const pollId = 'test-poll-id';
            const poll = {
              id: pollId,
              name: command.createPollDto.name,
              createdAt: new Date(),
              ended: false,
              options: command.createPollDto.options.map((option: string, index: number) => ({
                id: `${pollId}-${index}`,
                pollId: pollId,
                option: option,
                votes: 0,
              })),
            };
            mockPolls.set(pollId, poll);
            return Promise.resolve({ id: pollId });
          }
          if (command.constructor.name === 'VotePollCommand') {
            if (command.pollId === 'non-existent' || command.pollId === 'non-existent-id') {
              throw new NotFoundException('Poll not found');
            }
            if (command.option === 'Invalid Option') {
              throw new BadRequestException('Invalid option');
            }
            // Update vote count
            const poll = mockPolls.get(command.pollId) || mockPolls.get('1');
            if (poll) {
              const option = poll.options.find((opt: any) => opt.option === command.option);
              if (option) {
                option.votes += 1;
              }
            }
          }
          return Promise.resolve(undefined);
        }),
      },
    },
    {
      provide: QueryBus,
      useValue: {
        execute: jest.fn().mockImplementation((query) => {
          if (query.constructor.name === 'GetPollQuery') {
            if (query.id === '1') {
              return Promise.resolve({
                id: '1',
                name: 'favorite frontend framework?',
                createdAt: new Date(),
                ended: false,
                options: [
                  { id: '1-angular', pollId: '1', option: 'Angular', votes: 0 },
                  { id: '1-vue', pollId: '1', option: 'Vue', votes: 0 },
                  { id: '1-react', pollId: '1', option: 'React', votes: 0 },
                ],
              });
            }
            if (query.id === 'non-existent-id' || query.id === 'non-existent') {
              throw new NotFoundException(`Poll ${query.id} not found`);
            }
            // Check if poll exists in mock storage
            const poll = mockPolls.get(query.id);
            if (poll) {
              return Promise.resolve(poll);
            }
            // Return null for any other poll ID (non-existent)
            return Promise.resolve(null);
          }
          return Promise.resolve(null);
        }),
      },
    },
    {
      provide: PollsService,
      useValue: {
        onModuleInit: jest.fn(),
        savePoll: jest.fn().mockResolvedValue({
          id: 'test-poll-id',
          name: 'Test Poll',
          createdAt: new Date(),
          ended: false,
          options: [
            { id: 'opt-1', pollId: 'test-poll-id', option: 'Option 1', votes: 0 },
            { id: 'opt-2', pollId: 'test-poll-id', option: 'Option 2', votes: 0 },
          ],
        }),
        findPollById: jest.fn().mockImplementation((id: string) => {
          if (id === '1') {
            return Promise.resolve({
              id: '1',
              name: 'favorite frontend framework?',
              createdAt: new Date(),
              ended: false,
              options: [
                { id: '1-angular', pollId: '1', option: 'Angular', votes: 0 },
                { id: '1-vue', pollId: '1', option: 'Vue', votes: 0 },
                { id: '1-react', pollId: '1', option: 'React', votes: 0 },
              ],
            });
          }
          return Promise.resolve(null);
        }),
        votePoll: jest.fn().mockImplementation((pollId: string, option: string) => {
          if (pollId === 'non-existent') {
            throw new Error('Poll not found');
          }
          if (option === 'Invalid Option') {
            throw new Error('Invalid option');
          }
          return Promise.resolve({
            id: '1',
            name: 'favorite frontend framework?',
            createdAt: new Date(),
            ended: false,
            options: [
              { id: '1-angular', pollId: '1', option: 'Angular', votes: 0 },
              { id: '1-vue', pollId: '1', option: 'Vue', votes: 0 },
              { id: '1-react', pollId: '1', option: 'React', votes: option === 'React' ? 1 : 0 },
            ],
          });
        }),
      },
    },
  ],
})
export class TestModule { }