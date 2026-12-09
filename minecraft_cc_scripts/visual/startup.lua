local width = 24
local height = 12
local offset = 250
local wsServerUrl = "wss://stage.iscerbercute.com/api/v1/visual/ws"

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
    set_term_by_xy(x, y)
end

local function set_lamp_by_number(number, state)
    local real_number = offset + number
    peripheral.call("redstone_relay_" .. tostring(real_number), "setOutput", "front", not state)
end

local function set_lamp_by_xy(x, y, state)
    local number = (width * y) + x
    set_lamp_by_number(number, state)
end

local function set_full_display(state)
    local number = 0
    while number < (width * height) do
        set_lamp_by_number(number, state)
        set_term_by_number(number, state)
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
    while ws and not ws.isClosed do
        local ok, receive_frame = pcall(ws.receive)
        if not ok then os.reboot() end

        if frame then
            for i = 1, #frame do
                local value = string.unpack("b", split(frame)[i])
                set_lamp_by_number(i-1, value ~= 0)
                set_term_by_number(i-1, value ~= 0)
            end
        end
    end
end

set_full_display(false)

local function start()
    local w, error = http.websocket(wsServerUrl)
    if not w then
        print("Encountered an error while connecting to websocket: ", error)
        return
    end
    ws = w
    parallel.waitForAny(receive_frame)
end