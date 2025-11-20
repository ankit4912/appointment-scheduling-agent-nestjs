import { ApiProperty } from '@nestjs/swagger';

export class ChatDto {
  @ApiProperty({ description: 'ID of the user' })
  user_id: string;
  @ApiProperty({ description: 'Message from the user' })
  message: string;
}
