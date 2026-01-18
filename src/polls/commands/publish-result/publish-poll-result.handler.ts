import { CommandHandler, ICommandHandler } from "@nestjs/cqrs";
import { PublishPollResultCommand } from "./publish-poll-result.command";

@CommandHandler(PublishPollResultCommand)
export class PublishPollResultHandler
  implements ICommandHandler<PublishPollResultCommand> {
  async execute(command: PublishPollResultCommand): Promise<boolean> {
    console.log(`[COMMAND] Publishing poll result for ${command.pollId}`);
    return true;
  }
}
