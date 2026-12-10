local stairs = {
    ["front"] = {
        ["bottom"] = { 71, 72, 73, 74 },
        ["extension1"] = { 59, 60, 61, 62 },
        ["extension2"] = { 63, 64, 65, 66 },
        ["extension3"] = { 67, 68, 69, 70 }
    },
    ["left"] = {
        ["bottom"] = { 96, 97 },
        ["extension1"] = { 90, 91 },
        ["extension2"] = { 92, 93 },
        ["extension3"] = { 94, 95 }
    },
    ["right"] = {
        ["bottom"] = { 104, 105 },
        ["extension1"] = { 98, 99 },
        ["extension2"] = { 100, 101 },
        ["extension3"] = { 102, 103 }
    }
}
local delay = 0.2
local wsServerUrl = "wss://stage.iscerbercute.com/api/v1/trigger/"

function set_state(list, state)
    for _, name in ipairs(list) do
        peripheral.call("redstone_relay_" .. tostring(name), "setOutput", "top", state)
    end
end

function extend(side)
    if stairs[side] == nil then return end
    set_state(stairs[side].bottom, false)
    os.sleep(delay)
    set_state(stairs[side].extension1, true)
    os.sleep(delay)
    set_state(stairs[side].extension3, true)
end

function extend_all()
    parallel.waitForAll(
            function () extend("front") end,
            function () extend("left") end,
            function () extend("right") end
    )
end

function retract(side)
    if stairs[side] == nil then return end
    set_state(stairs[side].extension3, false)
    os.sleep(delay)
    set_state(stairs[side].extension1, false)
    os.sleep(delay)
    set_state(stairs[side].extension2, true)
    os.sleep(delay)
    set_state(stairs[side].extension2, false)
    os.sleep(delay)
    set_state(stairs[side].bottom, true)
end

function retract_all()
    parallel.waitForAll(
            function () retract("front") end,
            function () retract("left") end,
            function () retract("right") end
    )
end

function slice(tbl, first, last)
    local sub = {}
    for i = first, last do
        sub[#sub+1] = tbl[i]
    end
    return sub
end

local ws = nil

function receive_state()
    while ws and not ws.isClosed do
        local ok, state, isBinary = pcall(ws.receive)
        if not ok then os.reboot() end

        if state and isBinary then
            local byte = string.byte(state, 1)
            local id = bit32.rshift(byte, 1)
            local bool = bit32.band(byte, 1) == 1
            if id ~= 0 then return end
            if bool then
                extend_all()
            else
                retract_all()
            end
        end
    end
end

extend_all()

local function start()
    local w, error = http.websocket(wsServerUrl)
    if not w then
        print("Encountered an error while connecting to websocket: ", error)
        os.sleep(60)
        os.shutdown()
        return
    end
    ws = w
    parallel.waitForAny(receive_state)
end

start()