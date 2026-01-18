import { IsArray, IsString, ArrayMinSize, IsNotEmpty } from 'class-validator';

export class CreatePollDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsArray()
  @ArrayMinSize(2)
  options: string[];
}

