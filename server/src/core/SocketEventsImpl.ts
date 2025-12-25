import { SocketEvents } from './SocketEvents.enum';
import { Server, Socket } from 'socket.io';
export const socketEvents = (serverIo: Server) => {
  /** Create the socket connection */
  const connections: string[] = [];
  let clientRef: Socket;

  serverIo.sockets.on(SocketEvents.connection, (cl: Socket) => {
    clientRef = cl;
    console.log('💚 client connected well and session pushed to array 💚');
    // << send session data to connected client >> //
    connections.push(clientRef.id);
    console.log(connections);

    clientRef.emit(SocketEvents.afterConnect, {
      socketId: clientRef.id,
      message: 'hello user from socket server',
      active: true,
    });

    /** this fire when client send new message to get it then server
     * will post the data to the user on event `serverMessage`
     */
    clientRef.on(SocketEvents.newClientMessage, (msg: any) => {
      clientRef.emit(SocketEvents.serverMessage, {
        socketId: clientRef.id,
        message: 'notification rom server',
        active: true,
        data: { username: 'ahmed', age: 25 },
      });
    });

    // console.log(connections[0].id);
    // << listin to new message from client and redirect it to other connected clients >> //
    // clientRef.on(SocketEvents.newMessage, (messageObj:any) => {
    //   console.log('🧡 new message from client');

    //   // resend the message to all users without the sender
    //   clientRef.broadcast.emit(SocketEvents.serverMessage, {
    //     ...messageObj,
    //     socketId: messageObj.socketId,
    //     createDate: new Date().toLocaleString(),
    //   });
    // });

    // << send event to all connected users when the current user write [expect: sender] >> //
    // clientRef.on(SocketEvents.writing, (userText:any) => {
    //   clientRef.broadcast.emit('writing-user-text', userText);
    // });

    /** when user add an object */
    // clientRef.on('object-add', (drawObjectAdd) => {
    //   clientRef.broadcast.emit('new-add', drawObjectAdd);
    // });

    /** when user modify an object */
    // clientRef.on('object-edit', (drawObjectEdit) => {
    //   clientRef.broadcast.emit('new-modification', drawObjectEdit);
    // });

    // when user disconnect
    // clientRef.on(SocketEvents.disconnect, (data: any) => {
    //   const { socketId } = data;
    //   if (serverIo.sockets.sockets.has(socketId)) {
    //     console.log('yes this client is here');
    //     serverIo.sockets.sockets.delete(socketId);
    //     //  send message to current disconnected client
    //     clientRef.emit(SocketEvents.afterDisconnect, {
    //       socketId: clientRef.id,
    //       active: false,
    //       message: 'user disconnected',
    //     });
    //     // send message to all other clients
    //     clientRef.broadcast.emit(SocketEvents.afterDisconnect, {
    //       socketId: clientRef.id,
    //       active: false,
    //       message: 'user disconnected',
    //     });
    //     console.log('❤️socket disconnect well, and number of connected user now ❤️');
    //     console.log(connections);
    //   } else {
    //     console.log('no thing in disconnect 💟💟');
    //   }
    // });
  });

  serverIo.on(SocketEvents.disconnect, () => {
    clientRef.emit(SocketEvents.afterDisconnect, {
      socketId: clientRef.id,
      active: false,
    });
  });
};
