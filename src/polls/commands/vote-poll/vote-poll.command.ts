export class VotePollCommand {
  constructor(public readonly pollId: string, public readonly option: string) { }
}
