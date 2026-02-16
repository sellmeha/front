import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject, interval, of } from 'rxjs';
import { tap, catchError, map, filter, switchMap } from 'rxjs/operators';
import { AuthService } from './auth.service';

export interface Notification {
  id: number;
  userId: number;
  type: string;
  message: string;
  relatedEntityType?: string;
  relatedEntityId?: string;
  isRead: boolean;
  createdAt: string;
  readAt?: string;
}

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private apiUrl = 'http://localhost:8088/api/notifications';
  private notifications$ = new BehaviorSubject<Notification[]>([]);
  private unreadCount$ = new BehaviorSubject<number>(0);
  private pollingInterval = 30000; // 30 seconds

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {
    // Start polling for notifications only if logged in
    this.startPolling();
  }

  /**
   * Get all notifications for current user
   */
  getNotifications(): Observable<Notification[]> {
    return this.http.get<Notification[]>(this.apiUrl, { withCredentials: true }).pipe(
      tap(notifications => {
        this.notifications$.next(notifications);
        this.updateUnreadCount(notifications);
      }),
      catchError(error => {
        console.error('Error fetching notifications:', error);
        this.notifications$.next([]);
        return of([]);
      })
    );
  }

  /**
   * Get unread notifications
   */
  getUnreadNotifications(): Observable<Notification[]> {
    return this.http.get<Notification[]>(`${this.apiUrl}/unread`, { withCredentials: true }).pipe(
      tap(notifications => {
        const allNotifications = this.notifications$.value;
        const updated = allNotifications.map(n => {
          const unread = notifications.find(u => u.id === n.id);
          return unread ? { ...n, isRead: false } : n;
        });
        this.notifications$.next(updated);
        this.updateUnreadCount(updated);
      })
    );
  }

  /**
   * Get unread notification count
   */
  getUnreadCount(): Observable<number> {
    return this.http.get<{ count: number }>(`${this.apiUrl}/unread/count`, { withCredentials: true }).pipe(
      map(response => response.count),
      tap(count => {
        this.unreadCount$.next(count);
      }),
      catchError((error) => {
        console.error('Error fetching unread count:', error);
        this.unreadCount$.next(0);
        return of(0);
      })
    );
  }

  /**
   * Mark notification as read
   */
  markAsRead(notificationId: number): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/${notificationId}/read`, {}, { withCredentials: true }).pipe(
      tap(() => {
        const notifications = this.notifications$.value.map(n =>
          n.id === notificationId ? { ...n, isRead: true, readAt: new Date().toISOString() } : n
        );
        this.notifications$.next(notifications);
        this.updateUnreadCount(notifications);
      })
    );
  }

  /**
   * Mark all notifications as read
   */
  markAllAsRead(): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/read-all`, {}, { withCredentials: true }).pipe(
      tap(() => {
        const notifications = this.notifications$.value.map(n => ({
          ...n,
          isRead: true,
          readAt: new Date().toISOString()
        }));
        this.notifications$.next(notifications);
        this.unreadCount$.next(0);
      })
    );
  }

  /**
   * Get notifications as observable
   */
  getNotificationsObservable(): Observable<Notification[]> {
    return this.notifications$.asObservable();
  }

  /**
   * Get unread count as observable
   */
  getUnreadCountObservable(): Observable<number> {
    return this.unreadCount$.asObservable();
  }

  /**
   * Start polling for new notifications
   */
  private startPolling(): void {
    this.authService.isLoggedIn().subscribe(isLoggedIn => {
      if (isLoggedIn) {
        // Initial fetch
        this.getUnreadCount().subscribe();

        // Poll every 30 seconds
        interval(this.pollingInterval).subscribe(() => {
          if (this.authService.isAuthenticated()) {
            this.getUnreadCount().subscribe();
          }
        });
      } else {
        this.unreadCount$.next(0);
        this.notifications$.next([]);
      }
    });
  }

  /**
   * Update unread count from notifications array
   */
  private updateUnreadCount(notifications: Notification[]): void {
    const count = notifications.filter(n => !n.isRead).length;
    this.unreadCount$.next(count);
  }

  /**
   * Refresh notifications
   */
  refresh(): void {
    this.getNotifications().subscribe();
    this.getUnreadCount().subscribe();
  }
}

