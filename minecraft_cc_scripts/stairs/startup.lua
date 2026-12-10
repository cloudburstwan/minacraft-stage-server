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

while true do
    parallel.waitForAll(
        function () extend("front") end,
        function () extend("left") end,
        function () extend("right") end
    )
    sleep(3)
    parallel.waitForAll(
        function () retract("front") end,
        function () retract("left") end,
        function () retract("right") end
    )
    sleep(3)
end