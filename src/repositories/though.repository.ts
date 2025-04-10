import { Logger } from '@nestjs/common';
import { ChromaClient, Collection } from 'chromadb';

const CHROMA_URL = 'http://localhost:8000';
const chromaClient = new ChromaClient({ path: CHROMA_URL });

export class ThoughtRepository {
  private readonly logger = new Logger(ThoughtRepository.name);
  private collection: Collection;

  constructor() {
    this.initializeCollection();
  }

  private async initializeCollection(): Promise<void> {
    this.collection = await this.getOrCreateCollection();
  }

  private async getOrCreateCollection(): Promise<Collection> {
    try {
      return await chromaClient.getOrCreateCollection({ name: 'thoughts' });
    } catch (error) {
      this.logger.error('Error creating collection', error);
      throw error;
    }
  }

  async create(thought: {
    uid: string;
    thought: string;
    embedding: number[];
    tags?: string[];
    sentiments?: string[];
  }): Promise<void> {
    try {
      const fragment = {
        ids: [`${thought.uid}:${Date.now()}`],
        embeddings: [thought.embedding],
        documents: [thought.thought],
        metadata: [
          {
            source: 'nest',
            thoughtId: thought.uid,
            thought: thought.thought,
            tags: thought.tags,
            sentiments: thought.sentiments,
            createdAt: Date.now(),
            relatedThoughts: [],
          },
        ],
      };

      const response = await this.collection.upsert(fragment);

      return response;
    } catch (error) {
      this.logger.error('Error creating thought', error);
      throw error;
    }
  }

  async querySimilarThoughts(
    uid: string,
    embedding: number[],
    n = 5,
  ): Promise<string[]> {
    try {
      const response = await this.collection.query({
        queryEmbeddings: [embedding],
        nResults: n,
        where: {
          uid,
        },
      });

      // Filter out any null values and cast to string[]
      return response.documents[0].filter((doc): doc is string => doc !== null);
    } catch (error) {
      this.logger.error('Error querying Chroma', error);
      throw error;
    }
  }

  async getThoughts(uid: string): Promise<any> {
    const response = await this.collection.get({
      where: {
        uid,
      },
    });

    return response.documents;
  }
}
