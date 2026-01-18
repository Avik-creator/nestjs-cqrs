import { CommandHandler, EventBus, ICommandHandler } from "@nestjs/cqrs";
import { CreatePollCommand } from "./create-poll.command";
import { PollsService } from "../../polls.service";
import { Poll } from "../../polls.interface";
import { PollCreatedEvent } from "../../events/poll-created/poll-created.event";

@CommandHandler(CreatePollCommand)
export class CreatePollHandler implements ICommandHandler<CreatePollCommand> {
  constructor(
    private readonly pollsService: PollsService,
    private readonly eventBus: EventBus
  ) { }

  async execute(command: CreatePollCommand): Promise<{ id: string }> {
    const { name, options } = command.createPollDto;

    const pollId = crypto.randomUUID();

    await this.pollsService.savePoll({
      id: pollId,
      name,
      options,
      ended: false,
    });

    this.eventBus.publish(new PollCreatedEvent(pollId));

    return { id: pollId };
  }
}