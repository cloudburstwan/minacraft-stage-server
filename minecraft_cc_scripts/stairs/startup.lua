local stairs = {
    ["front"] = {
        ["bottom"] = { 309, 310, 311, 312 },
        ["extension1"] = { 313, 314, 315, 316 },
        ["extension2"] = { 317, 318, 319, 320 },
        ["extension3"] = { 321, 322, 323, 324 }
    },
    ["left"] = {
        ["bottom"] = { 325, 326 },
        ["extension1"] = { 327, 328 },
        ["extension2"] = { 329, 330 },
        ["extension3"] = { 331, 332 }
    },
    ["right"] = {
        ["bottom"] = { 333, 334 },
        ["extension1"] = { 335, 336 },
        ["extension2"] = { 337, 338 },
        ["extension3"] = { 339, 340 }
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
    while ws do
        local ok, state, isBinary = pcall(ws.receive)
        if not ok then
            ws = nil
        else
            if ok and state and isBinary then
                local byte = string.byte(state, 1)
                local id = bit32.rshift(byte, 1)
                local bool = bit32.band(byte, 1) == 1
                if id == 0 then
                    if bool then
                        extend_all()
                    else
                        retract_all()
                    end
                end
            end
        end
    end
end

extend_all()

local function start()
    local w, error = http.websocket(wsServerUrl, { binary = true })
    if not w then
        print("Encountered an error while connecting to websocket: ", error)
        os.sleep(60)
        os.shutdown()
        return
    end
    ws = w
    parallel.waitForAny(receive_state)
end

while true do
    start()
    os.sleep(5)
end