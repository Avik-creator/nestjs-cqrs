export interface PollOption {
  id: string;
  pollId: string;
  option: string;
  votes: number;
}

export interface Poll {
  id: string;
  name: string;
  createdAt: Date;
  options: PollOption[];
  ended: boolean;
}

