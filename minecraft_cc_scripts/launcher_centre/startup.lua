local relays = {
    ["out"] = { 345, 346, 347, 348 },
    ["up"] = { 349, 350, 351, 352 },
    ["launch"] = { 341, 342, 343, 344 }
}
local triggers = { 353, 354 }
local delay = 0.2
local calibratedTimeTillClose = 0.8
local wsServerUrl = "wss://stage.iscerbercute.com/api/v1/trigger/"

function set_state(list, state)
    for _, name in ipairs(list) do
        peripheral.call("redstone_relay_" .. tostring(name), "setOutput", "front", state)
    end
end

function get_state(list)
    local result = false
    for _, name in ipairs(list) do
        if result then break end
        result = peripheral.call("redstone_relay_" .. tostring(name), "getInput", "front")
    end
    print(result)
    return result
end

function open()
    set_state(relays.up, false)
    os.sleep(delay)
    set_state(relays.out, false)
end

function close()
    set_state(relays.out, true)
    os.sleep(delay)
    set_state(relays.up, true)
end

function launch()
    open()
    os.sleep(delay)
    set_state(relays.launch, true)
    os.sleep(calibratedTimeTillClose)
    set_state(relays.launch, false)
    close()
end

function wait_until_redstone_launch()
    while true do
        os.pullEvent("redstone")
        print("alooo")
        if get_state(triggers) then
            launch()
        end
    end
end

close()

local ws = nil

function receive_state()
    while ws do
        local ok, state, isBinary = pcall(ws.receive)
        if not ok then
            ws = nil
        else
            if state and isBinary then
                local byte = string.byte(state, 1)
                local id = bit32.rshift(byte, 1)
                local bool = bit32.band(byte, 1) == 1
                if id == 1 then
                    if bool then
                        open()
                    else
                        close()
                    end
                end
            end
        end
    end
end

local function start()
    local w, error = http.websocket(wsServerUrl, { binary = true })
    if not w then
        print("Encountered an error while connecting to websocket: ", error)
        os.sleep(60)
        os.shutdown()
        return
    end
    ws = w
    parallel.waitForAny(receive_state, wait_until_redstone_launch)
end

while true do
    start()
    os.sleep(5)
end