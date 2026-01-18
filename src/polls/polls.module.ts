import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { PollsController } from "./polls.controller";
import { PollsService } from "./polls.service";
import { Poll } from "./entities/poll.entity";
import { PollOption } from "./entities/poll-option.entity";

import { GetPollHandler } from "./queries/get-poll/get-poll.handler";
import { CreatePollHandler } from "./commands/create-poll/create-poll.handler";
import { VotePollHandler } from "./commands/vote-poll/vote-poll.handler";

import { PollCreatedHandler } from "./events/poll-created/poll-created.handler";
import { PollsSaga } from "./sagas/polls.saga";
import { PublishPollResultHandler } from "./commands/publish-result/publish-poll-result.handler";

@Module({
  imports: [TypeOrmModule.forFeature([Poll, PollOption])],
  controllers: [PollsController],
  providers: [
    PollsService,

    // Query Handlers
    GetPollHandler,

    // Command Handlers
    CreatePollHandler,
    VotePollHandler,
    PublishPollResultHandler,

    // Event Handlers
    PollCreatedHandler,

    // Sagas
    PollsSaga,
  ],
})
export class PollsModule { }
