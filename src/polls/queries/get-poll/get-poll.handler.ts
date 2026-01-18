import { NotFoundException } from "@nestjs/common";
import { IQueryHandler, QueryHandler } from "@nestjs/cqrs";
import { PollsService } from "src/polls/polls.service";
import { GetPollQuery } from "./get-poll.query";
import { Poll } from "src/polls/polls.interface";

@QueryHandler(GetPollQuery)
export class GetPollHandler implements IQueryHandler<GetPollQuery> {
  constructor(private readonly pollsService: PollsService) { }

  async execute(query: GetPollQuery): Promise<Poll> {
    const poll = this.pollsService.findPollById(query.id);
    if (!poll) throw new NotFoundException(`Poll ${query.id} not found`);
    return poll;
  }
}