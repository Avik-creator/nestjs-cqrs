import { CommandHandler, EventBus, ICommandHandler } from "@nestjs/cqrs";
import { CreatePollCommand } from "./create-poll.command";
import { PollsService } from "src/polls/polls.service";
import { Poll } from "src/polls/polls.interface";
import { PollCreatedEvent } from "src/polls/events/poll-created/poll-created.event";

@CommandHandler(CreatePollCommand)
export class CreatePollHandler implements ICommandHandler<CreatePollCommand> {
  constructor(
    private readonly pollsService: PollsService,
    private readonly eventBus: EventBus
  ) { }

  async execute(command: CreatePollCommand): Promise<{ id: string }> {
    const { name, options } = command.createPollDto;

    const poll: Poll = {
      id: crypto.randomUUID(),
      name,
      createdAt: new Date(),
      options: options.map((o) => ({ option: o, votes: 0 })),
      ended: false,
    };

    this.pollsService.savePoll(poll);

    this.eventBus.publish(new PollCreatedEvent(poll.id));

    return { id: poll.id };
  }
}