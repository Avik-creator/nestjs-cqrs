import { Command } from "@nestjs/cqrs";
import { CreatePollDto } from "src/polls/dto/create-poll.dto";

export class CreatePollCommand extends Command<{ id: string }> {
  constructor(public readonly createPollDto: CreatePollDto) {
    super();
  }
}