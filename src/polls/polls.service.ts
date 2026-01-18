import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { Poll } from "./polls.interface";

@Injectable()
export class PollsService {
  private polls: Poll[] = [
    {
      id: "1",
      name: "favorite frontend framework?",
      createdAt: new Date(),
      options: [
        { option: "Angular", votes: 0 },
        { option: "Vue", votes: 0 },
        { option: "React", votes: 0 },
      ],
      ended: false,
    },
  ];

  savePoll(poll: Poll): Poll {
    this.polls.push(poll);
    return poll;
  }

  findPollById(id: string): Poll | undefined {
    return this.polls.find((p) => p.id === id);
  }

  votePoll(pollId: string, option: string): Poll {
    const poll = this.findPollById(pollId);
    if (!poll) throw new NotFoundException("Poll not found");

    const opt = poll.options.find((o) => o.option === option);
    if (!opt) throw new BadRequestException("Invalid option");

    opt.votes++;
    return poll;
  }
}
