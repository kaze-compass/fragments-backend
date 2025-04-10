import { Injectable } from '@nestjs/common';
import { ThoughtRepository } from '../repositories/though.repository';
import { OpenAiService } from './openai.service';
import { SentimentAnalyzerService } from './sentiment-analyzer.service';

@Injectable()
export class AppService {
  constructor(
    private readonly thoughtRepository: ThoughtRepository,
    private readonly openaiService: OpenAiService,
    private readonly sentimentAnalyzerService: SentimentAnalyzerService,
  ) {}

  ping(): string {
    return 'pong';
  }

  async addThought(uid: string, thought: string): Promise<void> {
    const embedding = await this.openaiService.generateEmbedding(thought);
    await this.thoughtRepository.create({
      uid,
      thought,
      embedding,
    });
  }

  async getSimilarThoughts(uid: string): Promise<string[]> {
    const embedding = await this.openaiService.generateEmbedding('thought');
    return this.thoughtRepository.querySimilarThoughts(uid, embedding);
  }

  async analyzeThought(thought: string): Promise<{
    sentiment: string;
    emotions: string[];
  }> {
    const sentiment = await this.sentimentAnalyzerService.analyze(thought);
    return sentiment;
  }

  async getThoughts(uid: string): Promise<any> {
    return this.thoughtRepository.getThoughts(uid);
  }
}
