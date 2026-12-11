import VisualSource from "./VisualSource";

export class TimerSource extends VisualSource {
    // Numbers are 4x6
    private numbers = [
        0b1111_1001_1001_1001_1001_1111, // 0
        0b0010_0110_1010_0010_0010_1111, // 1
        0b1110_0001_0010_0100_1000_1111, // 2
        0b1110_0001_0110_0001_0001_1110, // 3
        0b0011_0101_1001_1111_0001_0001, // 4
        0b1111_1000_1111_0001_0001_1111, // 5
        0b1111_1000_1000_1111_1001_1111, // 6
        0b1110_0001_0010_0010_0100_0100, // 7
        0b0110_1001_0110_1001_1001_0110, // 8
        0b0110_1001_0111_0001_0010_0100, // 9
    ];
    public endsAt: Date;

    constructor(endsAt: Date) {
        super(20, true);
        this.endsAt = endsAt;
    }

    override render() {
        let timeLeft = this.endsAt.getTime() - Date.now();
        let minutes = Math.floor((timeLeft / 1000) / 60).toString().padStart(2, "0").split("");
        let seconds = ((timeLeft / 1000) % 60).toString().padStart(2, "0").split("");

        let topLeft = [ [1, 3], [6, 3], [14, 3], [19, 3] ]
        let chosenNumbers = [
            this.numbers[parseInt(minutes[0])],
            this.numbers[parseInt(minutes[1])],
            this.numbers[parseInt(seconds[0])],
            this.numbers[parseInt(seconds[1])]
        ];

        // Set seperator between mins and secs to always true
        this.setXYZ(12, 4, true)
        this.setXYZ(12, 7, true);

        chosenNumbers.forEach((n, i) => {
            this.drawNumber(n, topLeft[i][0], topLeft[i][1]);
        });
    }

    private setXYZ(x: number, y: number, state: boolean) {
        const bitIndex = (y * 24) + x;
        const byteIndex = Math.floor(bitIndex / 8);
        const bitOffset = 7 - (bitIndex % 8);

        if (state)
            this.buffer[byteIndex] |= (1 << bitOffset);
        else
            this.buffer[byteIndex] &= ~(1 << bitOffset);
    }

    private drawNumber(bitmap: number, x: number, y: number) {
        const totalBits = 4 * 6;

        for (let i = 0; i < totalBits; i++) {
            const bitPos = totalBits - 1 - i;
            const isOn = ((bitmap >> bitPos) & 1) === 1;

            const dx = i % 4;
            const dy = Math.floor(i / 4);

            this.setXYZ(x + dx, y + dy, isOn);
        }
    }
}