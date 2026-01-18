import { EventsHandler, IEventHandler } from "@nestjs/cqrs";
import { PollCreatedEvent } from "./poll-created.event";

@EventsHandler(PollCreatedEvent)
export class PollCreatedHandler implements IEventHandler<PollCreatedEvent> {
  handle(event: PollCreatedEvent) {
    console.log(`[EVENT] Poll created: ${event.pollId}`);
  }
}
