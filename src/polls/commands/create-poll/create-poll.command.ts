import { Command } from "@nestjs/cqrs";
import { CreatePollDto } from "../../dto/create-poll.dto";

export class CreatePollCommand extends Command<{ id: string }> {
  constructor(public readonly createPollDto: CreatePollDto) {
    super();
  }
}