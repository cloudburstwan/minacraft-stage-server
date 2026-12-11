import EventEmitter from "events";
import {calculateHashForBuffer} from "../BufferHasher";
import {clearInterval} from "node:timers";

export default class VisualSource extends EventEmitter {
    protected buffer: Buffer = Buffer.alloc(Math.ceil((24 * 12) / 8));
    private bufferSha256Hash: string | undefined;
    protected renderInterval: NodeJS.Timeout | undefined;
    public renderIntervalMs: number;
    private shouldResetBufferOnRender: boolean;

    constructor(renderIntervalMs: number = 20, shouldResetBufferOnRender: boolean = false) {
        super();

        this.renderIntervalMs = renderIntervalMs;
        this.shouldResetBufferOnRender = shouldResetBufferOnRender;
    }

    public start() {
        this.renderInterval = setInterval(() => {
            this._render();
        }, this.renderIntervalMs);
    }

    public stop() {
        clearInterval(this.renderInterval);
        this.renderInterval = undefined;
    }

    private _render() {
        if (this.shouldResetBufferOnRender) {
            for (let i = 0; i < Math.ceil((24 * 12) / 8); i++) {
                this.buffer[i] = 0b00000000;
            }
        }

        this.render();

        calculateHashForBuffer(this.buffer).then((hash) => {
            if (hash != this.bufferSha256Hash) {
                this.push();
            }
        })
    }

    protected render() {
        // This will be overriden
    }

    private push() {
        this.emit("data", this.buffer);
    }
}