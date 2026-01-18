import { IsString, IsNotEmpty } from "class-validator";

export class VotePollDto {
  @IsString()
  @IsNotEmpty()
  option: string;
}
