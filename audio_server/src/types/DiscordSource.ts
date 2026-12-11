import AudioSource from "./AudioSource";
import {opus} from "prism-media";
import {Client, VoiceChannel} from "discord.js";
import {EndBehaviorType, entersState, joinVoiceChannel, VoiceConnection, VoiceConnectionStatus} from "@discordjs/voice";
import {clearInterval} from "node:timers";
import {spawn} from "node:child_process";

export default class DiscordSource extends AudioSource {
    public userId: string;

    private discord: Client;
    private vcConnection: VoiceConnection | null = null;
    private silenceInterval: NodeJS.Timeout | null = null;

    constructor(userId: string) {
        super();
        this.userId = userId;

        if (["", null, undefined].includes(process.env.DISCORD_TOKEN))
            throw new ReferenceError("You must specify a Discord token to use a DiscordSource");

        if (["", null, undefined].includes(process.env.DISCORD_CHANNEL))
            throw new ReferenceError("You must specify a Discord VC channel to use a DiscordSource");

        this.discord = new Client({
            intents: [ "Guilds", "GuildVoiceStates" ]
        });
        this.discord.login(process.env.DISCORD_TOKEN);
        this.discord.on("clientReady", () => console.log("Discord client is ready!"));
    }

    public async start() {
        this.discord.once('clientReady', async () => {
            let vcChannel = (await this.discord.channels.fetch(process.env.DISCORD_CHANNEL!));
            if (!(vcChannel instanceof VoiceChannel))
                throw new TypeError("The Discord VC channel provided is not a VoiceChannel");
            if (!vcChannel.joinable)
                throw new Error("The current Discord client does not have permission to join the VC channel configured");

            this.vcConnection = joinVoiceChannel({
                channelId: vcChannel.id,
                guildId: vcChannel.guildId,
                adapterCreator: vcChannel.guild.voiceAdapterCreator,
                selfMute: true,
                selfDeaf: false
            });

            this.vcConnection.on(VoiceConnectionStatus.Disconnected, async () => {
                await this._onVCConnectionDisconnect();
            });

            let audioReceiveStream = this.vcConnection?.receiver.subscribe(this.userId, {
                end: { behavior: EndBehaviorType.Manual }
            });

            const pcmDecoder = new opus.Decoder({
                rate: 48000,
                channels: 2,
                frameSize: 960
            });

            audioReceiveStream.pipe(pcmDecoder);

            let ffmpeg = spawn('ffmpeg', [
                '-f', 's16le',
                '-ar', '48000',
                '-ac', '2',
                //'-fflaags', 'nobuffer',
                '-i', 'pipe:0',
                //'-filter_complex', '"[0:a][1:a]amix=inputs=2:duration=first:dropout_transition=0[aout]"',
                //'-map', '[aout]',
                '-analyzeduration', '0',
                '-loglevel', '0',
                '-f', 'dfpwm',
                '-ar', '48000',
                '-ac', '1',
                //'-flush_packets', '1',
                'pipe:1'
            ]);

            const FRAME_BYTES = 3840;
            const FRAME_NS = 20_000_000n;
            const SILENCE_FRAME = Buffer.alloc(FRAME_BYTES);

            const audioQueue: any[] = [];
            let leftover = Buffer.alloc(0);

            pcmDecoder.on('data', chunk => {
                const combined = leftover.length ? Buffer.concat([leftover, chunk]) : chunk;
                let offset = 0;

                while (offset + FRAME_BYTES <= combined.length) {
                    audioQueue.push(combined.subarray(offset, offset + FRAME_BYTES));
                    offset += FRAME_BYTES;
                }

                leftover = combined.subarray(offset);

                if (audioQueue.length > 5){
                    audioQueue.splice(0, audioQueue.length - 5);
                }
            });

            let nextTick = process.hrtime.bigint();

            function pumpAudio() {
                const now = process.hrtime.bigint();

                while (now > nextTick) {
                    const frame = audioQueue.length > 0 ? audioQueue.shift() : SILENCE_FRAME;
                    ffmpeg.stdin.write(frame);
                    nextTick += FRAME_NS;
                }

                const delayMs = Math.max(1, Number((nextTick - process.hrtime.bigint()) / 1_000_000n));
                setTimeout(pumpAudio, delayMs);
            }

            pumpAudio();

            this.output = ffmpeg.stdout;

            this.output.on("data", chunk => {
                //console.log(chunk);
                this._process(chunk);
            });

            ffmpeg.on('error', (err) => {
                console.error('Failed to start FFmpeg:', err);
            });

            ffmpeg.on('exit', (code, signal) => {
                console.error(`FFmpeg exited early! Code: ${code}, Signal: ${signal}`);
            });

            ffmpeg.stdin.on('error', (err) => {
                console.error('FFmpeg stdin error:', err);
            });
        });
    }

    private async _onVCConnectionDisconnect() {
        try {
            await Promise.race([
                entersState(this.vcConnection!, VoiceConnectionStatus.Signalling, 5000),
                entersState(this.vcConnection!, VoiceConnectionStatus.Connecting, 5000),
            ]);
        } catch {
            this.vcConnection!.destroy();
            this.vcConnection = null;
            this.stop();
        }
    }

    override stop() {
        this.vcConnection?.destroy();
        this.vcConnection = null;
        if (this.silenceInterval)
            clearInterval(this.silenceInterval);
        this.silenceInterval = null;
        this.discord.destroy();
        super.stop();
    }
}