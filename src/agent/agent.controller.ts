import { Controller, Post, Body } from '@nestjs/common';
import { AgentService } from './agent.service';
import { AgentDto } from './dto/get-agent.dto';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';

@ApiTags('Agents')
@Controller('agent')
export class AgentController {
  constructor(private readonly agentService: AgentService) {}

  @Post('message')
  @ApiOperation({ summary: 'Send a message to the agent' })
  @ApiResponse({ status: 201, description: 'Message sent successfully' })
  @ApiResponse({ status: 400, description: 'Bad request' })
  async handleMessage(@Body() getAgentDto: AgentDto) {
    return this.agentService.handleMessage(
      getAgentDto.user_id,
      getAgentDto.message,
    );
  }
}
