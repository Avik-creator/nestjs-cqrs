import { Command } from "@nestjs/cqrs";

export class PublishPollResultCommand extends Command<boolean> {
  constructor(public readonly pollId: string) {
    super();
  }
}
