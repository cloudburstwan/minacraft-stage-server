local stairs = {
    [front] = {
        [bottom] = {  },
        [extension1] = {  },
        [extension2] = {  },
        [extension3] = {  }
    },
    [left] = {
        [bottom] = {  },
        [extension1] = {  },
        [extension2] = {  },
        [extension3] = {  }
    },
    [right] = {
        [bottom] = {  },
        [extension1] = {  },
        [extension2] = {  },
        [extension3] = {  }
    }
}

function set_state(list, side, state)
    for _, name in ipairs(list) do
        peripheral.call(name, "setOutput", side, not state)
    end
end

function extend(side)
    if stairs[side] == nil then return end
    set_state(stairs[side].bottom, "front", false)
    os.sleep(0.2)
    set_state(stairs[side].extension1, "top", true)
    os.sleep(0.2)
    set_state(stairs[side].extension3, "top", true)
end

function retract(side)
    if stairs[side] == nil then return end
    set_state(stairs[side].extension3, "top", false)
    os.sleep(0.2)
    set_state(stairs[side].extension1, "top", false)
    os.sleep(0.2)
    set_state(stairs[side].extension2, "top", true)
    os.sleep(0.2)
    set_state(stairs[side].extension2, "top", false)
    os.sleep(0.2)
    set_state(stairs[side].bottom, "front", true)
end

while true do
    extend("front")
    sleep(3)
    retract("front")
    sleep(3)
end