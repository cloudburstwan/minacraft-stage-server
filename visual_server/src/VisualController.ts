import VisualSource from "./types/VisualSource";
import { WebSocket } from "ws";

export class VisualController {
    private _visualSource: VisualSource | null = null;
    private subscribers: WebSocket[] = [];

    public addSubscriber(subscriber: WebSocket) {
        this.subscribers.push(subscriber);
    }

    public removeSubscriber(subscriber: WebSocket) {
        this.subscribers = this.subscribers.filter(sub => sub != subscriber);
    }

    get visualSource(): VisualSource | null {
        return this._visualSource;
    }

    set visualSource(value: VisualSource | null) {
        this._visualSource?.stop();
        this._visualSource = value;
        if (this._visualSource != null) {
            this._visualSource.start();
            this._visualSource.on("data", (frame) => {
                this.subscribers.forEach((subscriber: WebSocket) => {
                    subscriber.send(frame, { binary: true });
                })
            });
        }
    }
}