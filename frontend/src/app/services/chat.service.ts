import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';

export interface ChatMessage { id: number; senderId: number; senderName: string; receiverId: number; receiverName: string; cropId?: number; cropName?: string; message: string; readStatus: boolean; createdAt: string; }

@Injectable({ providedIn: 'root' })
export class ChatService {
  constructor(private http: HttpClient) {}
  send(receiverId: number, message: string, cropId?: number) { return this.http.post<ChatMessage>(`${environment.apiUrl}/chat/messages`, { receiverId, message, cropId }); }
  conversation(otherUserId: number) { return this.http.get<ChatMessage[]>(`${environment.apiUrl}/chat/conversations/${otherUserId}`); }
}
