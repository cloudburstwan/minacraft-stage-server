import {Readable} from "node:stream";
import {FFmpeg} from "prism-media";
import EventEmitter from "node:events";

export default class AudioSource extends EventEmitter {
    protected sendBuffer: any[] = [];
    protected totalBytesRead = 0;

    protected output: Readable | null = null;

    constructor() {
        super();
    }

    public async start() {
        this.output = new FFmpeg({
            args: []
        });

        this.output.on("data", chunk => this._process.bind(this, chunk));
    }

    protected _process(chunk: Buffer) {
        this.sendBuffer.push(...chunk);

        this.totalBytesRead += chunk.byteLength;
        if (this.totalBytesRead >= 4096) {
            let data = this.sendBuffer.splice(4096);
            this.totalBytesRead -= 4096;

            this.emit("data", data);
        }
    }

    public stop() {
        this.output?.destroy();
    }
}