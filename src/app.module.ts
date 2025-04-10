import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './services/app.service';
import { ThoughtRepository } from './repositories/though.repository';
import { OpenAiService } from './services/openai.service';
import { SentimentAnalyzerService } from './services/sentiment-analyzer.service';

@Module({
  imports: [],
  controllers: [AppController],
  providers: [
    AppService,
    ThoughtRepository,
    OpenAiService,
    SentimentAnalyzerService,
  ],
})
export class AppModule {}
