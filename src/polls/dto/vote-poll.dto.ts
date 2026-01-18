import { IsString } from "class-validator";

export class VotePollDto {
  @IsString()
  option: string;
}
