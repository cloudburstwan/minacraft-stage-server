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

function set_state(list, state)
    for _, name in ipairs(list) do
        peripheral.call("redstone_relay_" .. tostring(name), "setOutput", "top", state)
    end
end

function extend(side)
    if stairs[side] == nil then return end
    set_state(stairs[side].bottom, false)
    os.sleep(0.5)
    set_state(stairs[side].extension1, true)
    os.sleep(0.5)
    set_state(stairs[side].extension3, true)
end

function retract(side)
    if stairs[side] == nil then return end
    set_state(stairs[side].extension3, false)
    os.sleep(0.5)
    set_state(stairs[side].extension1, false)
    os.sleep(0.5)
    set_state(stairs[side].extension2, true)
    os.sleep(0.5)
    set_state(stairs[side].extension2, false)
    os.sleep(0.5)
    set_state(stairs[side].bottom, true)
end

while true do
    extend("front")
    sleep(3)
    retract("front")
    sleep(3)
end