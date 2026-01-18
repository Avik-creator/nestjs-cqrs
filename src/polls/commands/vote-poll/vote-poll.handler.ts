import {
  AggregateRoot,
  CommandHandler,
  EventPublisher,
  ICommandHandler,
} from "@nestjs/cqrs";
import { BadRequestException, NotFoundException } from "@nestjs/common";
import { PollsService } from "../../polls.service";
import { VotePollCommand } from "./vote-poll.command";
import { PollVotedEvent } from "./poll-votes.event";

@CommandHandler(VotePollCommand)
export class VotePollHandler extends AggregateRoot implements ICommandHandler<VotePollCommand> {
  constructor(
    private readonly pollsService: PollsService,
    private readonly publisher: EventPublisher
  ) {
    super();
    this.publisher.mergeObjectContext(this);
  }

  async execute(command: VotePollCommand): Promise<void> {
    const result = await this.pollsService.votePoll(command.pollId, command.option);

    if (!result.success) {
      if (result.error === "Poll not found") {
        throw new NotFoundException(result.error);
      } else if (result.error === "Invalid option") {
        throw new BadRequestException(result.error);
      } else {
        throw new BadRequestException(result.error || "Vote failed");
      }
    }

    this.apply(new PollVotedEvent(command.pollId));
    this.commit();
  }
}
