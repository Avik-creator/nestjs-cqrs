import { Query } from "@nestjs/cqrs";
import { Poll } from "src/polls/polls.interface";

export class GetPollQuery extends Query<Poll> {
  constructor(public readonly id: string) {
    super();
  }
}