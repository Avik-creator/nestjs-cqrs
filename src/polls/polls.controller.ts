import { Body, Controller, Get, Param, Post } from "@nestjs/common";
import { CommandBus, QueryBus } from "@nestjs/cqrs";
import { CreatePollDto } from "./dto/create-poll.dto";
import { VotePollDto } from "./dto/vote-poll.dto";

import { CreatePollCommand } from "./commands/create-poll/create-poll.command";
import { GetPollQuery } from "./queries/get-poll/get-poll.query";
import { VotePollCommand } from "./commands/vote-poll/vote-poll.command";

@Controller("polls")
export class PollsController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus
  ) { }

  @Post()
  async createPoll(@Body() dto: CreatePollDto) {
    const res = await this.commandBus.execute(new CreatePollCommand(dto));
    return { message: "Poll created", pollId: res.id };
  }

  @Get(":id")
  async getPoll(@Param("id") id: string) {
    return this.queryBus.execute(new GetPollQuery(id));
  }

  @Post(":id/vote")
  async votePoll(@Param("id") id: string, @Body() dto: VotePollDto) {
    await this.commandBus.execute(new VotePollCommand(id, dto.option));
    return { message: "Vote registered" };
  }
}
