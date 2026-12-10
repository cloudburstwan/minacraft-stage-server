import AudioSource from "./AudioSource";
import {FFmpeg} from "prism-media";
import YTDlpWrap from "yt-dlp-wrap";
import {ChildProcessWithoutNullStreams, spawn} from "node:child_process";

export default class YouTubeSource extends AudioSource {
    public videoId: string;

    private ytdlp: ChildProcessWithoutNullStreams | undefined;

    constructor(videoId: string) {
        super();
        this.videoId = videoId;
    }

    public async start() {
        this.ytdlp = spawn('yt-dlp', [
            '-f', 'bestaudio[ext=m4a]/best[ext=m4a]', // Select compatible stream
            '-x', '--audio-format', 'mp3',
            '--js-runtimes', 'node', // Use Node.js to solve YouTube JS challenges
            '-o', '-',               // Pipe output to stdout
            `https://www.youtube.com/watch?v=${this.videoId}`
        ]);

        let ffmpeg = new FFmpeg({
            args: [
                '-re',
                '-stream_loop', '1',
                '-i', 'pipe:0',
                '-analyzeduration', '0',
                '-loglevel', '0',
                '-f', 'dfpwm',
                '-ar', '48000',
                '-ac', '1'
            ]
        });

        this.output = this.ytdlp.stdout.pipe(ffmpeg);

        this.output.on("data", chunk => { this._process(chunk); });
    }

    override stop(){
        this.ytdlp?.kill();
        super.stop();
    }
}