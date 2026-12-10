import express from 'express';
import { WebSocketServer } from 'ws';
//import FileSource from "./types/FileSource";
import YouTubeSource from "./types/YouTubeSource";
import StreamSource from "./types/StreamSource";
import {AudioController} from "./AudioController";
import FileSource from "./types/FileSource";
import AudioSource from "./types/AudioSource";
import DiscordSource from "./types/DiscordSource";

const api = express();
const wss = new WebSocketServer({ noServer: true });

//const fileSource = new FileSource("https://s3.cloudburst.lgbt/uploads/Syntheon%20Heatwave.mp3");
//const fileSource = new FileSource("https://vedal.ai/instrumentals/files/NEUROTOXIN%20INST.mp3");
//const fileSource = new YouTubeSource("qF232RR-NvM");
const fileSource = new YouTubeSource("-VpIwCgO4zs")
//const fileSource = new StreamSource("https://euc13.playlist.ttvnw.net/v1/playlist/CvMEEOJbWzYyqjeeHyyoRassWzzHh2jKZZm2DRtgSd0Kp9DVzC_9vXl8THGZdFzTmCy2FjszgwRpZpZeJ_Yg1N3UHKDlCm3FzVDkFl8v0H1Pf9HxL5gdHJ3CqrPkns6yf76vcTlILvwQE2v4jd4AjGj-3blikrnKLW8Urn-9XnoLWuef3t_kYVAw1fT6iDNce3GEcv_2WrvKcU577g1Veget46Ja1CvHl6rENQyCAcVcdVCe-mGX98vC_STw5CQK072rSJmDFBaYipndLeAb_K0G-37vx1L2zWzn84IR5cZwV7d0ct1TI_I9vwN8r5b3MvR3aYugtz1ZRxeJTH0tmGs5auk7Bijkr5scdTJaA45naa0UzPgVm6t_MuqlhFXWV6hZUT6LsUyRZ5JgTorym2paJV_-yhsSVhTPcDgRD6kjAiJFrqnTSLVaHlqm6kDG6Uwef_0VKPBQOIo8bTVs6SjO6iC4ytRvQeuv0XxlyAvnQd-kwg6BzwsRtIBFauaSti9lksrUnxic8swPIddKaO_Ktb9pX0_LhLSxmQ4hQmgMHsJpIxN1B_FRWGocixoXDma8xMMT8jN9-G1rkpaoQ29PQFJWPSvn1XakW575S7Naa9ET8oxhXH7-NBqSqg_Er0v89FvF_wn_f6qRdjhKLsRPzN7Fn3QFvZQS54vxQ5HXZrvWpt0wNNpn4AmsH03uwSK9DtGSXtk9Umv_yIf1lrZfREGf5wyPv2voJBhhDyg4awVvcE0UJbLxEsaGyQsXKR0ozeV2-6OIquarrwsP4SsNV7RE64ZpEAgh4tKSqINrGugqkJl-DCKS_LF_YtPFnlHe8u_aGgwbOp6ulss4d-qbfCQgASoJZXUtd2VzdC0yMOIQ.m3u8");

const audioController = new AudioController();
audioController.audioSource = fileSource;

const http = api.listen(80, () => {
    console.log('Listening on port 80');
});

api.post("/test", (_, res) => {
    audioController.audioSource = new StreamSource("https://euc13.playlist.ttvnw.net/v1/playlist/CvMEEOJbWzYyqjeeHyyoRassWzzHh2jKZZm2DRtgSd0Kp9DVzC_9vXl8THGZdFzTmCy2FjszgwRpZpZeJ_Yg1N3UHKDlCm3FzVDkFl8v0H1Pf9HxL5gdHJ3CqrPkns6yf76vcTlILvwQE2v4jd4AjGj-3blikrnKLW8Urn-9XnoLWuef3t_kYVAw1fT6iDNce3GEcv_2WrvKcU577g1Veget46Ja1CvHl6rENQyCAcVcdVCe-mGX98vC_STw5CQK072rSJmDFBaYipndLeAb_K0G-37vx1L2zWzn84IR5cZwV7d0ct1TI_I9vwN8r5b3MvR3aYugtz1ZRxeJTH0tmGs5auk7Bijkr5scdTJaA45naa0UzPgVm6t_MuqlhFXWV6hZUT6LsUyRZ5JgTorym2paJV_-yhsSVhTPcDgRD6kjAiJFrqnTSLVaHlqm6kDG6Uwef_0VKPBQOIo8bTVs6SjO6iC4ytRvQeuv0XxlyAvnQd-kwg6BzwsRtIBFauaSti9lksrUnxic8swPIddKaO_Ktb9pX0_LhLSxmQ4hQmgMHsJpIxN1B_FRWGocixoXDma8xMMT8jN9-G1rkpaoQ29PQFJWPSvn1XakW575S7Naa9ET8oxhXH7-NBqSqg_Er0v89FvF_wn_f6qRdjhKLsRPzN7Fn3QFvZQS54vxQ5HXZrvWpt0wNNpn4AmsH03uwSK9DtGSXtk9Umv_yIf1lrZfREGf5wyPv2voJBhhDyg4awVvcE0UJbLxEsaGyQsXKR0ozeV2-6OIquarrwsP4SsNV7RE64ZpEAgh4tKSqINrGugqkJl-DCKS_LF_YtPFnlHe8u_aGgwbOp6ulss4d-qbfCQgASoJZXUtd2VzdC0yMOIQ.m3u8");
    res.status(201).send();
});

api.get("/", (_, res) => {
    let sourceType = "";
    let sourceValue: string | null = null;
    switch (audioController.audioSource?.constructor.name) {
        case undefined:
            sourceType = "none";
            break;
        case "FileSource":
            sourceType = "file";
            sourceValue = (audioController.audioSource as FileSource).file;
            break;
        case "StreamSource":
            sourceType = "stream";
            sourceValue = (audioController.audioSource as StreamSource).url;
            break;
        case "YouTubeSource":
            sourceType = "youtube";
            sourceValue = (audioController.audioSource as YouTubeSource).videoId;
            break;
        case "DiscordSource":
            sourceType = "discord";
            sourceValue = (audioController.audioSource as DiscordSource).userId;
            break;
        default:
            sourceType = "unknown";
            break;
    }

    res.status(200).json({
        type: sourceType,
        value: sourceValue
    });
});

api.patch("/", express.json(), (req, res) => {
    try {
        const hasValue = (![null, undefined].includes(req.body.value)) && typeof req.body.value === "string";

        let audioSource: AudioSource | null;
        switch (req.body.type) {
            case "none":
                audioSource = null;
                return;
            case "file":
                if (!hasValue) throw new ReferenceError();
                audioSource = new FileSource(req.body.value);
                break;
            case "stream":
                if (!hasValue) throw new ReferenceError();
                audioSource = new StreamSource(req.body.value);
                break;
            case "youtube":
                if (!hasValue) throw new ReferenceError();
                audioSource = new YouTubeSource(req.body.value);
                break;
            case "discord":
                if (!hasValue) throw new ReferenceError();
                audioSource = new DiscordSource(req.body.value);
                break;
            default:
                res.status(400).json({
                    code: "UNKNOWN_TYPE",
                    message: "The type provided is not known."
                });
                return;
        }

        audioController.audioSource = audioSource;
        res.status(201).send();
    } catch (err: any) {
        if (err instanceof ReferenceError) {
            res.status(400).json({
                code: "MISSING_VALUE",
                message: "The type provided requires a value!"
            });
        } else {
            console.error(err);
            res.status(500).json({
                code: "INTERNAL_SERVER_ERROR",
                message: "An internal error occured. Please inform the sysadmin."
            })
        }
    }
})

http.on('upgrade', (request, Socket, head) => {
    wss.handleUpgrade(request,  Socket,  head,  (ws) => {
        wss.emit("connection", ws, request);
        audioController.addSubscriber(ws);
        ws.once('close', () => {
            audioController.removeSubscriber(ws);
        });
    });
});

process.on("exit", () => {
    audioController.audioSource = null;
    wss.close();
    http.close();
})