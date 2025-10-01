// API service for saving/loading markdown content
// Using JSONPlaceholder as suggested in the requirements

const API_BASE_URL = 'https://jsonplaceholder.typicode.com';

export interface SavedContent {
  id?: number;
  title: string;
  body: string;
  userId?: number;
}

export class MarkdownAPI {
  private static async makeRequest<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${API_BASE_URL}${endpoint}`;
    const response = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    });

    if (!response.ok) {
      throw new Error(`API request failed: ${response.status} ${response.statusText}`);
    }

    return response.json();
  }

  static async saveContent(content: string, title: string = 'Markdown Document'): Promise<SavedContent> {
    try {
      const savedContent = await this.makeRequest<SavedContent>('/posts', {
        method: 'POST',
        body: JSON.stringify({
          title,
          body: content,
          userId: 1, // Default user ID
        }),
      });
      return savedContent;
    } catch (error) {
      console.error('Failed to save content:', error);
      throw new Error('Failed to save content to server');
    }
  }

  static async loadContent(id: number): Promise<SavedContent> {
    try {
      const content = await this.makeRequest<SavedContent>(`/posts/${id}`);
      return content;
    } catch (error) {
      console.error('Failed to load content:', error);
      throw new Error('Failed to load content from server');
    }
  }

  static async listSavedContent(): Promise<SavedContent[]> {
    try {
      const contents = await this.makeRequest<SavedContent[]>('/posts?_limit=10');
      return contents;
    } catch (error) {
      console.error('Failed to list content:', error);
      throw new Error('Failed to load saved documents');
    }
  }
}

