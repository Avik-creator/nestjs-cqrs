import {
  AggregateRoot,
  CommandHandler,
  EventPublisher,
  ICommandHandler,
} from "@nestjs/cqrs";
import { PollsService } from "src/polls/polls.service";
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
    this.pollsService.votePoll(command.pollId, command.option);

    this.apply(new PollVotedEvent(command.pollId));
    this.commit();
  }
}
