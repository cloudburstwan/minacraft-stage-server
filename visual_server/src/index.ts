import express from "express";
import { WebSocketServer } from "ws";
import {VisualController} from "./VisualController";
import {TimerSource} from "./types/TimerSource";

const api = express();
const wss = new WebSocketServer({ noServer: true });

const visualController = new VisualController();
visualController.visualSource = new TimerSource(new Date(Date.now() + (5*60*1000)));

const http = api.listen(80, () => {
    console.log("Listening on port 80");
});

http.on('upgrade', (request, Socket, head) => {
    wss.handleUpgrade(request,  Socket,  head,  (ws) => {
        wss.emit("connection", ws, request);
        visualController.addSubscriber(ws);
        ws.once('close', () => {
            visualController.removeSubscriber(ws);
        });
    });
});

process.on("exit", () => {
    visualController.visualSource = null;
    wss.close();
    http.close();
})