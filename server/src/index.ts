import { Request, Response } from 'express';
import { log, info } from 'console';
const express = require('express');
const cors = require('cors');
const macip = require('getmac').default;
import * as dotenv from 'dotenv';
import * as SocketIO from 'socket.io';
import * as http from 'http';
import { socketEvents } from './core/SocketEventsImpl';

(() => {
  dotenv.config();
  const port = process.env.PORT || 3001;
  const app = express();
  // << create the server for socket io >> //
  const server = http.createServer(app);
  // << socket io instance  >> //
  const socketIo = new SocketIO.Server(server, {
    cors: {
      origin: '*',
      methods: ['GET', 'POST'],
      credentials: true,
    },
    transports: ['websocket', 'polling'],
    allowEIO3: true,
  });

  // socket events handler
  socketEvents(socketIo);
  app.use(cors({ origin: '*' }));
  server.listen(port, () => {
    info(`🟢 app starts on port ${port}`);
  });
})();
