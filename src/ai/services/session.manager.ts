import { Injectable, Logger } from '@nestjs/common';

interface SessionContext {
  sessionId: string;
  userId: string;
  messages: Array<{
    role: 'system' | 'user' | 'assistant';
    content: string;
    timestamp: Date;
  }>;
  metadata: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * 会话管理器
 *
 * 管理用户与 AI 的对话上下文
 */
@Injectable()
export class SessionManager {
  private readonly logger = new Logger(SessionManager.name);
  private sessions = new Map<string, SessionContext>();

  /**
   * 创建新会话
   */
  createSession(userId: string, metadata: Record<string, any> = {}): string {
    const sessionId = `sess_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    this.sessions.set(sessionId, {
      sessionId,
      userId,
      messages: [],
      metadata,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    this.logger.log(`创建会话: ${sessionId}, 用户: ${userId}`);
    return sessionId;
  }

  /**
   * 获取会话
   */
  getSession(sessionId: string): SessionContext | undefined {
    return this.sessions.get(sessionId);
  }

  /**
   * 添加消息
   */
  addMessage(
    sessionId: string,
    role: 'system' | 'user' | 'assistant',
    content: string,
  ): void {
    const session = this.sessions.get(sessionId);
    if (!session) {
      this.logger.warn(`会话不存在: ${sessionId}`);
      return;
    }

    session.messages.push({
      role,
      content,
      timestamp: new Date(),
    });
    session.updatedAt = new Date();

    // 限制历史消息数量（保留最近 20 条）
    if (session.messages.length > 20) {
      session.messages = session.messages.slice(-20);
    }
  }

  /**
   * 获取格式化对话历史
   */
  getConversationHistory(sessionId: string): string {
    const session = this.sessions.get(sessionId);
    if (!session || session.messages.length === 0) {
      return '';
    }

    return session.messages
      .map((msg) => {
        const roleLabel = msg.role === 'assistant' ? 'AI' : msg.role === 'system' ? '系统' : '用户';
        return `${roleLabel}: ${msg.content}`;
      })
      .join('\n\n');
  }

  /**
   * 删除会话
   */
  deleteSession(sessionId: string): boolean {
    const result = this.sessions.delete(sessionId);
    if (result) {
      this.logger.log(`删除会话: ${sessionId}`);
    }
    return result;
  }

  /**
   * 清空过期会话
   */
  cleanupExpiredSessions(maxAgeMs: number = 24 * 60 * 60 * 1000): void {
    const now = Date.now();
    let count = 0;

    for (const [sessionId, session] of this.sessions.entries()) {
      if (now - session.updatedAt.getTime() > maxAgeMs) {
        this.sessions.delete(sessionId);
        count++;
      }
    }

    if (count > 0) {
      this.logger.log(`清理 ${count} 个过期会话`);
    }
  }
}
