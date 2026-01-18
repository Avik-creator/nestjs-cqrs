import { Query } from "@nestjs/cqrs";
import { Poll } from "../../polls.interface";

export class GetPollQuery extends Query<Poll> {
  constructor(public readonly id: string) {
    super();
  }
}