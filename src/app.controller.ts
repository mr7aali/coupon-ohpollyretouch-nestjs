import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AppService } from './app.service.js';
import { HelloSuccessResponseDto } from './docs/dto/api-docs.dto.js';

@ApiTags('App')
@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @ApiOperation({ summary: 'Basic API welcome route' })
  @ApiOkResponse({
    description: 'Returns a simple success message.',
    type: HelloSuccessResponseDto,
  })
  @Get()
  getHello(): string {
    return this.appService.getHello();
  }
}
