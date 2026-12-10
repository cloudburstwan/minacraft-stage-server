local relays = {
    ["out"] = { 76, 77, 80, 81 },
    ["up"] = { 34, 75, 78, 79 },
    ["launch"] = { 130, 131, 132, 133 }
}
local triggers = { 141, 658 }
local delay = 0.2
local calibratedTimeTillClose = 1
local wsServerUrl = "wss://stage.iscerbercute.com/api/v1/trigger/"

function set_state(list, state)
    for _, name in ipairs(list) do
        peripheral.call("redstone_relay_" .. tostring(name), "setOutput", "top", state)
    end
end

function get_state(list)
    local result = false
    for _, name in ipairs(list) do
        if result then break end
        result = peripheral.call("redstone_relay_" .. tostring(name), "getOutput", "front")
    end
    print(triggers)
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

local debounce = false

function wait_until_redstone_launch()
    while true do
        --os.pullEvent("redstone")
        print("alooo")
        if get_state(triggers) and not debounce then
            debounce = true
            launch()
        elseif not get_state(triggers) then
            debounce = false
        end

        os.sleep(delay)
    end
end

parallel.waitForAny(
        function()
            print("hiii")
            wait_until_redstone_launch()
        end
)