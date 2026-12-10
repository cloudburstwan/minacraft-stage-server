import AudioSource from "./AudioSource";
import {FFmpeg} from "prism-media";

export default class StreamSource extends AudioSource {
    public url: string;

    constructor(url: string) {
        super();
        this.url = url;
    }

    public async start() {
        this.output = new FFmpeg({
            args: [
                '-i', `${this.url}`,
                '-analyzeduration', '0',
                '-loglevel', '0',
                '-f', 'dfpwm',
                '-ar', '48000',
                '-ac', '1'
            ]
        });

        this.output.on("data", chunk => { this._process(chunk); });
    }
}