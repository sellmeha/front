import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { ChatService } from '../core/services/chat.service';
import { AuthService } from '../core/services/auth.service';
import { marked } from 'marked';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

interface Message {
  text: string;
  isUser: boolean;
  timestamp: Date;
  html?: SafeHtml;
}

@Component({
  selector: 'app-chat-bot',
  standalone: true,
  imports: [CommonModule, FormsModule, MatIconModule],
  templateUrl: './Chat-bot.Component.html',
  styleUrls: ['./Chat-bot.Component.css']
})
export class ChatBotComponent implements OnInit {
  messages: Message[] = [];
  newMessage: string = '';
  isOpen: boolean = false;
  isTyping: boolean = false;
  isLoggedIn: boolean = false;
  isUserRole: boolean = false;

  constructor(
    private chatService: ChatService,
    private authService: AuthService,
    private sanitizer: DomSanitizer
  ) { }

  ngOnInit(): void {
    this.authService.isLoggedIn().subscribe(status => {
      this.isLoggedIn = status;
      this.isUserRole = this.authService.hasRole('USER');
    });

    if (this.messages.length === 0) {
      this.addWelcomeMessage();
    }
  }

  private addWelcomeMessage(): void {
    const text = 'Bonjour ! Je suis Khayriati, votre assistant intelligent. Comment puis-je vous aider aujourd\'hui ?';
    this.messages.push({
      text: text,
      isUser: false,
      timestamp: new Date(),
      html: this.sanitizer.bypassSecurityTrustHtml(marked.parse(text) as string)
    });
  }

  clearChat(): void {
    this.messages = [];
    this.addWelcomeMessage();
  }

  toggleChat(): void {
    this.isOpen = !this.isOpen;
  }

  sendMessage(): void {
    if (!this.newMessage.trim()) return;

    const userMessage = this.newMessage;
    this.messages.push({
      text: userMessage,
      isUser: true,
      timestamp: new Date(),
      html: this.sanitizer.bypassSecurityTrustHtml(marked.parse(userMessage) as string)
    });
    this.newMessage = '';
    this.isTyping = true;
    this.scrollToBottom();

    // Handle guests or users without USER role (since backend restricts to USER role)
    if (!this.isLoggedIn || !this.isUserRole) {
      setTimeout(() => {
        const guestResponse = "Veuillez vous inscrire ou vous connecter pour discuter avec moi ! 😊";
        this.messages.push({
          text: guestResponse,
          isUser: false,
          timestamp: new Date(),
          html: this.sanitizer.bypassSecurityTrustHtml(marked.parse(guestResponse) as string)
        });
        this.isTyping = false;
        this.scrollToBottom();
      }, 1000);
      return;
    }

    this.chatService.sendMessage(userMessage).subscribe({
      next: (response) => {
        this.messages.push({
          text: response,
          isUser: false,
          timestamp: new Date(),
          html: this.sanitizer.bypassSecurityTrustHtml(marked.parse(response) as string)
        });
        this.isTyping = false;
        this.scrollToBottom();
      },
      error: (err) => {
        console.error('Chat error:', err);
        this.messages.push({
          text: 'Désolé, une erreur est survenue. Veuillez réessayer plus tard.',
          isUser: false,
          timestamp: new Date()
        });
        this.isTyping = false;
        this.scrollToBottom();
      }
    });
  }

  private scrollToBottom(): void {
    setTimeout(() => {
      const chatBody = document.querySelector('.chat-body');
      if (chatBody) {
        chatBody.scrollTop = chatBody.scrollHeight;
      }
    }, 100);
  }
}
