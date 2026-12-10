import AudioSource from "./AudioSource";
import {FFmpeg} from "prism-media";

export default class FileSource extends AudioSource {
    public file: string;

    constructor(file: string) {
        super();
        this.file = file;
    }

    public async start() {
        this.output = new FFmpeg({
            args: [
                '-re',
                '-stream_loop', '1',
                '-i', `${this.file}`,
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