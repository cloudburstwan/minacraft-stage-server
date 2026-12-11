local dfpwm = require("cc.audio.dfpwm")
local decoder = dfpwm.make_decoder()

-- The server we connect to in order to receive audio frames
local wsServerUrl = "wss://stage.iscerbercute.com/api/v1/audio/"

-- Discover all speakers connected to this computer
local speakers = {}
for _, side in ipairs(peripheral.getNames()) do
    if peripheral.getType(side) == "speaker" then
        table.insert(speakers, peripheral.wrap(side))
    end
end

local ws = nil
local audioBuffer = {}
local MAX_BUFFER_SIZE = 20
local running = false

-- Play a decoded audio packet on then speaker
local function play_on_speaker(speaker, decoded)
    local play_success, play_err = pcall(function()
        while not speaker.playAudio(decoded, 3) do
            os.pullEvent("speaker_audio_empty")
        end
    end)
    if not play_success then
        print("Encountered an error while playing audio on speaker:", play_err)
    end
end

-- Loop and play any audio in the buffer
local function play_audio()
    while running do
        if #audioBuffer > 0 then
            local chunk = table.remove(audioBuffer, 1)
            local ok, decoded = pcall(decoder, chunk)
            if ok then
                print(decoded)
                for _, speaker in ipairs(speakers) do
                    play_on_speaker(speaker, decoded)
                end
            end
        else
            os.sleep(0.05)
        end
    end
end

-- Receive audio from the WS server
local function receive_audio()
    while running and ws and not ws.isClosed() do
        local chunk = ws.receive()
        if chunk then
            table.insert(audioBuffer, chunk)
            if #audioBuffer > MAX_BUFFER_SIZE then
                table.remove(audioBuffer, 1)
            end
        else
            running = false
        end
    end
end

parallel.waitForAny(
    function()
        while running do
            play_audio()
        end
    end,
    function()
        while running do
            receive_audio()
        end
    end,
    function()
        local event = os.pullEventRaw("terminate")
        if event == "terminate" then ws.close() end
    end
)

local function start()
    local w, error = http.websocket(wsServerUrl, { binary = true })
    if not w then
        print("Encountered an error while connecting to websocket: ", error)
        os.sleep(60)
        os.shutdown()
        return
    end
    ws = w
    running = true
    parallel.waitForAny(play_audio, receive_audio)
end

while true do
    start()
    os.sleep(5)
end