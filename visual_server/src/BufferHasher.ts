import crypto from "crypto";

export async function calculateHashForBuffer (buffer: Buffer) {
    const hash = crypto.createHash("sha256");
    hash.update(buffer);
    return hash.digest("hex");
}