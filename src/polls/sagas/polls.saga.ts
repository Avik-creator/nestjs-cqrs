import { Injectable } from "@nestjs/common";
import { Saga, ofType } from "@nestjs/cqrs";
import { Observable, map, tap } from "rxjs";
import { PollVotedEvent } from "../commands/vote-poll/poll-votes.event";
import { PublishPollResultCommand } from "../commands/publish-result/publish-poll-result.command";

@Injectable()
export class PollsSaga {
  @Saga()
  onVote(events$: Observable<any>) {
    return events$.pipe(
      ofType(PollVotedEvent),
      tap((e) => console.log(`[SAGA] Detected vote on poll ${e.pollId}`)),
      map((event) => new PublishPollResultCommand(event.pollId))
    );
  }
}
