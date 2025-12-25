export enum SocketEvents {
  /**  when new client connect to socket */
  connection = 'connection',
  /** event fired after user connected to socket server */
  afterConnect = 'after-connection',
  /**  event fire when `new message` recived from client */
  newClientMessage = 'new-client-message',
  /** event fire to send message again to users */
  serverMessage = 'new-server-message',
  /**  event fire when user write on keyboard */
  writing = 'writing',
  /**  event fire when client disconnected */
  disconnect = 'disconnect',
  /** event fired after user disconnected from server */
  afterDisconnect = 'after-disconnect',
}
