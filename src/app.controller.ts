import { Controller, Get, Post, Body, UseGuards, Req } from '@nestjs/common';
import { Request } from 'express';
import { AppService } from './services/app.service';
import { FirebaseAuthGuard } from './guards/firebase.guard';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get('ping')
  ping(): string {
    return this.appService.ping();
  }

  @Post('thoughts')
  @UseGuards(FirebaseAuthGuard)
  addThought(
    @Req() req: Request,
    @Body() body: { thought: string },
  ): Promise<void> {
    const user = req.user as { uid: string };
    return this.appService.addThought(user.uid, body.thought);
  }

  @Get('thoughts')
  @UseGuards(FirebaseAuthGuard)
  getThoughts(@Req() req: Request): Promise<string[]> {
    const user = req.user as { uid: string };
    return this.appService.getThoughts(user.uid);
  }

  @Post('thoughts/sentiments')
  @UseGuards(FirebaseAuthGuard)
  async analyzeThought(
    @Body() body: { thought: string },
  ): Promise<{ sentiment: string; emotions: string[] }> {
    const sentiment = await this.appService.analyzeThought(body.thought);
    return sentiment;
  }
}
