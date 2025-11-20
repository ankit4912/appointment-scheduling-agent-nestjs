import { Controller, Post, Body } from '@nestjs/common';
import { ChatService } from './chat.service';
import { ChatDto } from './dto/get-chat.dto';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';

@ApiTags('Chat')
@Controller('chat')
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  @Post('message')
  @ApiOperation({
    summary: 'Send a chat message to the agent',
    description:
      'Sends a user message to the chat system and receives an agent response.',
  })
  @ApiResponse({ status: 201, description: 'Message processed successfully.' })
  @ApiResponse({ status: 400, description: 'Invalid message payload.' })
  async message(@Body() getChatDto: ChatDto) {
    const res = await this.chatService.handleMessage(
      getChatDto.user_id,
      getChatDto.message,
    );
    return res;
  }
}
