import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { Poll } from "./entities/poll.entity";
import { PollOption } from "./entities/poll-option.entity";

@Injectable()
export class PollsService {
  constructor(
    @InjectRepository(Poll)
    private pollRepository: Repository<Poll>,
    @InjectRepository(PollOption)
    private pollOptionRepository: Repository<PollOption>,
  ) { }

  async onModuleInit() {
    // Seed initial data
    const existingPoll = await this.pollRepository.findOne({ where: { id: "1" } });
    if (!existingPoll) {
      const poll = this.pollRepository.create({
        id: "1",
        name: "favorite frontend framework?",
        ended: false,
      });

      const savedPoll = await this.pollRepository.save(poll);

      const options = [
        { id: "1-angular", pollId: "1", option: "Angular", votes: 0 },
        { id: "1-vue", pollId: "1", option: "Vue", votes: 0 },
        { id: "1-react", pollId: "1", option: "React", votes: 0 },
      ];

      await this.pollOptionRepository.save(options);
    }
  }

  async savePoll(pollData: { id: string; name: string; options: string[]; ended?: boolean }): Promise<Poll> {
    const poll = this.pollRepository.create({
      id: pollData.id,
      name: pollData.name,
      ended: pollData.ended || false,
    });

    const savedPoll = await this.pollRepository.save(poll);

    // Create poll options
    const options = pollData.options.map((option, index) =>
      this.pollOptionRepository.create({
        id: `${pollData.id}-${index}`,
        pollId: pollData.id,
        option,
        votes: 0,
      })
    );

    await this.pollOptionRepository.save(options);

    // Load the poll with options
    const pollWithOptions = await this.findPollById(pollData.id);
    if (!pollWithOptions) {
      throw new Error('Failed to save poll');
    }
    return pollWithOptions;
  }

  async findPollById(id: string): Promise<Poll | null> {
    return this.pollRepository.findOne({
      where: { id },
      relations: ['options'],
    });
  }

  async votePoll(pollId: string, option: string): Promise<{ success: boolean; poll?: Poll; error?: string }> {
    try {
      const poll = await this.findPollById(pollId);
      if (!poll) {
        return { success: false, error: "Poll not found" };
      }

      const pollOption = poll.options.find((o) => o.option === option);
      if (!pollOption) {
        return { success: false, error: "Invalid option" };
      }

      // Update the vote count
      await this.pollOptionRepository.update(
        { id: pollOption.id },
        { votes: pollOption.votes + 1 }
      );

      // Return the updated poll
      const updatedPoll = await this.findPollById(pollId);
      if (!updatedPoll) {
        return { success: false, error: "Failed to retrieve updated poll" };
      }
      return { success: true, poll: updatedPoll };
    } catch (error) {
      return { success: false, error: "Database error" };
    }
  }
}
