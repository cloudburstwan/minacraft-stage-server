import AudioSource from "./types/AudioSource";
import { WebSocket } from "ws";

export class AudioController {
    private _audioSource: AudioSource | null = null;

    private subscribers: WebSocket[] = [];

    constructor() {}

    public addSubscriber(subscriber: WebSocket): void {
        this.subscribers.push(subscriber);
    }

    public removeSubscriber(subscriber: WebSocket): void {
        this.subscribers = this.subscribers.filter(sub => sub != subscriber);
    }

    get audioSource(): AudioSource | null {
        return this._audioSource;
    }

    set audioSource(audioSource: AudioSource | null) {
        this._audioSource?.stop(); // Stop existing audioSource before switching
        this._audioSource = audioSource;
        if (this._audioSource != null) {
            this._audioSource.start();
            this._audioSource.on('data', (data) => {
                this.subscribers.forEach(async (subscriber) => {
                    subscriber.send(Buffer.from(data), {binary: true});
                });
            });
        }
    }
}