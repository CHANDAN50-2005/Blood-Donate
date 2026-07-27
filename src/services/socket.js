import { io } from 'socket.io-client';

const SOCKET_URL = import.meta.env.VITE_API_URL ? import.meta.env.VITE_API_URL.replace('/api', '') : 'http://localhost:5000';

class SocketService {
  constructor() {
    this.socket = null;
    this.isConnected = false;
  }

  connect(userId, role) {
    if (!this.socket) {
      this.socket = io(SOCKET_URL, {
        reconnectionAttempts: 5,
        reconnectionDelay: 1000,
        transports: ['websocket', 'polling']
      });

      this.socket.on('connect', () => {
        this.isConnected = true;
        console.log('Connected to LifeLink Real-Time Engine:', this.socket.id);
        if (userId || role) {
          this.socket.emit('join_room', { userId, role });
        }
      });

      this.socket.on('disconnect', () => {
        this.isConnected = false;
        console.log('Disconnected from LifeLink Real-Time Engine');
      });
    } else if (this.isConnected && (userId || role)) {
      this.socket.emit('join_room', { userId, role });
    }
    return this.socket;
  }

  joinRequestRoom(requestId) {
    if (this.socket && requestId) {
      this.socket.emit('join_request_room', requestId);
    }
  }

  broadcastRequest(requestData) {
    if (this.socket) {
      this.socket.emit('broadcast_request', requestData);
    }
  }

  acceptRequest(data) {
    if (this.socket) {
      this.socket.emit('accept_request', data);
    }
  }

  sendChat(data) {
    if (this.socket) {
      this.socket.emit('send_chat', data);
    }
  }

  on(event, callback) {
    if (this.socket) {
      this.socket.on(event, callback);
    }
  }

  off(event, callback) {
    if (this.socket) {
      this.socket.off(event, callback);
    }
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.isConnected = false;
    }
  }
}

export const socketService = new SocketService();
