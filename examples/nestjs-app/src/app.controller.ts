import { Controller, Get, Header } from '@nestjs/common';
import { TextBy } from '@comneed/textby';
import { join } from 'path';

@Controller()
export class AppController {
  @Get()
  async getRoot() {
    return {
      message: 'NestJS + TextBy Demo',
      endpoints: {
        '/': 'This information',
        '/llms.txt': 'Generated markdown using TextBy (file-based)',
        '/api.txt': 'API documentation example',
      },
    };
  }

  @Get('llms.txt')
  @Header('Content-Type', 'text/plain; charset=utf-8')
  async getLlmsTxt(): Promise<string> {
    const textby = new TextBy();

    // 서버사이드에서 파일 경로 사용
    const markdown = await textby.render({
      template: join(process.cwd(), 'templates', 'api.md'),
      data: join(process.cwd(), 'data', 'api-data.json'),
    });

    return markdown;
  }

  @Get('api.txt')
  @Header('Content-Type', 'text/plain; charset=utf-8')
  async getApiTxt(): Promise<string> {
    const textby = new TextBy();

    // 서버사이드에서 파일 경로 사용
    const markdown = await textby.render({
      template: join(process.cwd(), 'templates', 'api.md'),
      data: join(process.cwd(), 'data', 'api-data.json'),
    });

    return markdown;
  }
}
