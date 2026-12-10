local stairs = {
    ["front"] = {
        ["bottom"] = { 71, 72, 73, 74 },
        ["extension1"] = { 59, 60, 61, 62 },
        ["extension2"] = { 63, 64, 65, 66 },
        ["extension3"] = { 67, 68, 69, 70 }
    },
    ["left"] = {
        ["bottom"] = {  },
        ["extension1"] = {  },
        ["extension2"] = {  },
        ["extension3"] = {  }
    },
    ["right"] = {
        ["bottom"] = {  },
        ["extension1"] = {  },
        ["extension2"] = {  },
        ["extension3"] = {  }
    }
}

function set_state(list, side, state)
    for _, name in ipairs(list) do
        peripheral.call("redstone_relay_" .. tostring(name), "setOutput", side, not state)
    end
end

function extend(side)
    if stairs[side] == nil then return end
    set_state(stairs[side].bottom, "front", false)
    os.sleep(0.3)
    set_state(stairs[side].extension1, "top", true)
    os.sleep(0.3)
    set_state(stairs[side].extension3, "top", true)
end

function retract(side)
    if stairs[side] == nil then return end
    set_state(stairs[side].extension3, "top", false)
    os.sleep(0.3)
    set_state(stairs[side].extension1, "top", false)
    os.sleep(0.3)
    set_state(stairs[side].extension2, "top", true)
    os.sleep(0.3)
    set_state(stairs[side].extension2, "top", false)
    os.sleep(0.3)
    set_state(stairs[side].bottom, "front", true)
end

while true do
    extend("front")
    sleep(3)
    retract("front")
    sleep(3)
end