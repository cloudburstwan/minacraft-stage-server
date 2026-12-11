import express from 'express';
import { WebSocketServer } from 'ws';

const api = express();
const wss = new WebSocketServer({ noServer: true });

api.patch("/stairs", express.json(), (req, res) => {
    if (![true, false].includes(req.body.state)) {
        res.status(400).json({
            code: "INVALID_STATE",
            message: "The state of the stairs can only be `true` (extended) or `false` (retracted)."
        });
        return;
    }

    let payload = assemblePayload(0, req.body.state);
    wss.clients.forEach((client) => {
        client.send(payload, { binary: true });
    });

    res.status(201).send();
});

api.patch("/trapdoor/:location", express.json(), (req, res) => {
    if (!["centre", "main"].includes(req.params.location)) {
        res.status(400).json({
            code: "INVALID_LOCATION",
            message: "The location of the trapdoor provided can only be `centre` or `main`"
        });
        return;
    }
    if (![true, false].includes(req.body.state)) {
        res.status(400).json({
            code: "INVALID_STATE",
            message: "The state of the stairs can only be `true` (extended) or `false` (retracted)."
        });
        return;
    }

    let id: number = ({ "centre": 1, "main": 2 } as { [key: string]: number })[req.params.location];

    let payload = assemblePayload(id, req.body.state);
    wss.clients.forEach((client) => {
        client.send(payload, { binary: true });
    });

    res.status(201).send();
});

function assemblePayload(id: number, state: boolean) {
    if (id < 0 || id > 127)
        throw Error(`The id provided is out of range! (${id}, requires 0-127)`);

    const i = id & 0x7F;
    const s = state ? 1 : 0;

    const byte = (i << 1) | s;

    return Buffer.from([byte]);
}

const http = api.listen(80, () => {
    console.log('Listening on port 80');
});

http.on('upgrade', (request, Socket, head) => {
    wss.handleUpgrade(request,  Socket,  head,  (ws) => {
        wss.emit("connection", ws, request);
    });
});

process.on("exit", () => {
    wss.close();
    http.close();
})