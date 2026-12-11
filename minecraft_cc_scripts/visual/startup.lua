local width = 24
local height = 12
local offset = 21
local wsServerUrl = "wss://stage.iscerbercute.com/api/v1/visual/"

term.clear()
term.setCursorPos(1,1)
term.write("Preview:")

local function set_term_by_xy(x, y, state)
    term.setCursorPos(x+1, y+3)
    if state then
        term.write("#")
    else
        term.write(".")
    end
end

local function set_term_by_number(number, state)
    local y = math.floor(number / width)
    local x = number - (y * width)
    set_term_by_xy(x, y, state)
end

local function set_lamp_by_number(number, state)
    local real_number = offset + number
    peripheral.call("redstone_relay_" .. tostring(real_number), "setOutput", "front", not state)
end

local function set_full_display(state)
    local number = 0
    while number < (width * height) do
        set_lamp_by_number(number, state)
        set_term_by_number(number, state)
        number = number + 1
    end
end

function split_str(input)
    local t = {}
    for str in string.gmatch(input, ".") do
        table.insert(t, str)
    end
    return t
end

local ws = nil

function receive_frame()
    while ws do
        local ok, frame, isBinary = pcall(ws.receive)
        if not ok then
            ws = nil
        else
            if frame then
                for i = 0, (width * height) - 1 do
                    local byteIdx = math.floor(i / 8) + 1
                    local bitOffset = 7 - (i % 8)

                    local byteVal = string.byte(frame, byteIdx) or 0
                    local isOn = bit32.band(bit32.rshift(byteVal, bitOffset), 1) == 1

                    set_lamp_by_number(i, isOn)
                    set_term_by_number(i, isOn)
                end
            end
        end
    end
end

set_full_display(false)

local function start()
    local w, error = http.websocket(wsServerUrl, { binary = true })
    if not w then
        print("Encountered an error while connecting to websocket: ", error)
        os.sleep(60)
        os.shutdown()
        return
    end
    ws = w
    parallel.waitForAny(receive_frame)
end

while true do
    start()
    os.sleep(5)
end