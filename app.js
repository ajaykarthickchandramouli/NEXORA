const client = new WebSocket("ws://192.168.1.8:3000");

let leftState = {
    joyStick : document.getElementById("leftJoystick"),
    stick : document.getElementById("leftStick"),
    pointerId : null,
    isDragging : false,
    centerX : 0,
    centerY : 0,
    rect : null,
    rBase : 0,
    rKnob : 0,
    rMax : 0,
    deltaX : 0,
    deltaY : 0,
    dist : 0,
    limitedX : 0,
    limitedY : 0,
    normalisedX : 0,
    normalisedY : 0
};
let rightState = {
    joyStick : document.getElementById("rightJoystick"),
    stick : document.getElementById("rightStick"),
    pointerId : null,
    isDragging : false,
    centerX : 0,
    centerY : 0,
    rect : null,
    rBase : 0,
    rKnob : 0,
    rMax : 0,
    deltaX : 0,
    deltaY : 0,
    dist : 0,
    limitedX : 0,
    limitedY : 0,
    normalisedX : 0,
    normalisedY : 0
};

let buttonElements = {
    bA : document.getElementById("A"),
    bB : document.getElementById("B"),
    bX : document.getElementById("X"),
    bY : document.getElementById("Y")
};

let dPad = {
    up : document.getElementById("up"),
    down : document.getElementById("down"),
    left : document.getElementById("left"),
    right : document.getElementById("right")
};

let shoulderButtons = {
    LB : document.getElementById("LB"),
    RB : document.getElementById("RB"),
    LT : document.getElementById("LT"),
    RT : document.getElementById("RT"),
    lFillBar : document.getElementById("lFillBar"),
    rFillBar : document.getElementById("rFillBar")
};

let triggerStates = {
    LT : {
        isPressed : false,
        pointerId : null,
        startTime : 0
    },
    RT : {
        isPressed : false,
        pointerId : null,
        startTime : 0
    }
};

let systemButtonsElements = {
    view : document.getElementById("view"),
    menu : document.getElementById("menu")
};

let controllerState = {
    leftStick : {
        x : 0,
        y : 0
    },
    rightStick : {
        x : 0,
        y : 0
    },
    buttons : {
        A : false,
        B : false,
        X : false,
        Y : false
    },
    dPad : {
        up : false,
        down : false,
        left : false,
        right : false
    },
    shoulders : {
        LB : false,
        RB : false,
        LT : 0,
        RT : 0
    },
    systemButtons : {
        view : false,
        menu : false
    }
};

function initializeJoystick(state){
    state.rect = state.joyStick.getBoundingClientRect();
    state.centerX = (state.rect.right + state.rect.left)/2;
    state.centerY = (state.rect.top + state.rect.bottom)/2;
    state.rBase = state.rect.width/2;
    state.rKnob = state.stick.getBoundingClientRect().width/2;
    state.rMax = state.rBase - state.rKnob;
};

initializeJoystick(leftState);
initializeJoystick(rightState);

leftState.stick.addEventListener("pointerdown", event => handlePointerDown(event, leftState));
rightState.stick.addEventListener("pointerdown", event => handlePointerDown(event, rightState));
function handlePointerDown(event, state){
    if(event.target === state.stick){
        state.pointerId = event.pointerId;
        state.isDragging = true;
        event.preventDefault();
    }
}

document.addEventListener("pointermove", event =>{
    handlePointerMove(event, rightState);
     handlePointerMove(event, leftState);
});
function handlePointerMove(event, state){
    if(state.isDragging === true && state.pointerId === event.pointerId){
        state.deltaX = event.clientX - state.centerX;
        state.deltaY = event.clientY - state.centerY; 
        state.dist = Math.sqrt(Math.pow(state.deltaX, 2) + Math.pow(state.deltaY, 2));
    }
    else{
        return;
    }

    if(state.dist <= state.rMax){
        state.stick.style.transform = `translate(${state.deltaX}px, ${state.deltaY}px)`;
        state.limitedX = state.deltaX;
        state.limitedY = state.deltaY;
    }
    else{
        state.limitedX = (state.deltaX/state.dist)*state.rMax;
        state.limitedY = (state.deltaY/state.dist)*state.rMax;
        state.stick.style.transform = `translate(${state.limitedX}px, ${state.limitedY}px)`;
    }
    state.normalisedX = state.limitedX/state.rMax;
    state.normalisedY = state.limitedY/state.rMax;
    if(state === leftState){
       controllerState.leftStick.x = state.normalisedX;
       controllerState.leftStick.y = state.normalisedY;
    }
    else if(state === rightState){
        controllerState.rightStick.x = state.normalisedX;
        controllerState.rightStick.y = state.normalisedY;
    }
}

document.addEventListener("pointerup", (event) =>{
    handlePointerUp(event, rightState);
    handlePointerUp(event, leftState);
});

document.addEventListener("pointercancel", (event) => {
    handlePointerUp(event, leftState);
    handlePointerUp(event, rightState);
})
function handlePointerUp(event, state){
    if(state.pointerId === event.pointerId){
        state.isDragging = false;
        state.pointerId = null;
        state.limitedX = 0;
        state.limitedY = 0;
        state.normalisedY = 0;
        state.normalisedX = 0;
        if(state === leftState){
            controllerState.leftStick.x = 0;
            controllerState.leftStick.y = 0;
        }
        else if(state === rightState){
            controllerState.rightStick.x = 0;
            controllerState.rightStick.y = 0;
        }
        state.stick.style.transform = "translate(0px, 0px)";
    }
}

buttonElements.bA.addEventListener("pointerdown", (event) =>{
    buttonElements.bA.setPointerCapture(event.pointerId);   
    controllerState.buttons.A = true;
});
buttonElements.bB.addEventListener("pointerdown", (event) => {
    buttonElements.bB.setPointerCapture(event.pointerId);
    controllerState.buttons.B = true;
});
buttonElements.bX.addEventListener("pointerdown", (event) =>{
    buttonElements.bX.setPointerCapture(event.pointerId);
    controllerState.buttons.X = true;
});
buttonElements.bY.addEventListener("pointerdown", (event) => {
    buttonElements.bY.setPointerCapture(event.pointerId);
    controllerState.buttons.Y = true;
});

function releaseA(){
    controllerState.buttons.A = false;
}
function releaseB(){
    controllerState.buttons.B = false;
}
function releaseX(){
    controllerState.buttons.X = false;
}
function releaseY(){
    controllerState.buttons.Y = false;
}

buttonElements.bA.addEventListener("pointerup", releaseA);
buttonElements.bB.addEventListener("pointerup", releaseB);
buttonElements.bX.addEventListener("pointerup", releaseX);
buttonElements.bY.addEventListener("pointerup", releaseY);

buttonElements.bA.addEventListener("pointercancel", releaseA);
buttonElements.bB.addEventListener("pointercancel", releaseB);
buttonElements.bX.addEventListener("pointercancel", releaseX);
buttonElements.bY.addEventListener("pointercancel", releaseY);

dPad.up.addEventListener("pointerdown", (event) => {
    dPad.up.setPointerCapture(event.pointerId);
    controllerState.dPad.up = true;
});

dPad.down.addEventListener("pointerdown", (event) => {
    dPad.down.setPointerCapture(event.pointerId);
    controllerState.dPad.down = true;
});

dPad.left.addEventListener("pointerdown", (event) => {
    dPad.left.setPointerCapture(event.pointerId);
    controllerState.dPad.left = true;
});

dPad.right.addEventListener("pointerdown", (event) => {
    dPad.right.setPointerCapture(event.pointerId);
    controllerState.dPad.right = true;
});

function releaseUp(){
    controllerState.dPad.up = false;
}

function releaseDown(){
    controllerState.dPad.down = false;
}

function releaseLeft(){
    controllerState.dPad.left = false;
}

function releaseRight(){
    controllerState.dPad.right = false;
}

dPad.up.addEventListener("pointerup", releaseUp);
dPad.up.addEventListener("pointercancel", releaseUp);

dPad.down.addEventListener("pointerup", releaseDown);
dPad.down.addEventListener("pointercancel", releaseDown);

dPad.left.addEventListener("pointerup", releaseLeft);
dPad.left.addEventListener("pointercancel", releaseLeft);

dPad.right.addEventListener("pointerup", releaseRight);
dPad.right.addEventListener("pointercancel", releaseRight);

shoulderButtons.LB.addEventListener("pointerdown", (event) => {
    shoulderButtons.LB.setPointerCapture(event.pointerId);
    controllerState.shoulders.LB = true;
});

shoulderButtons.RB.addEventListener("pointerdown", (event) =>{
    shoulderButtons.RB.setPointerCapture(event.pointerId);
    controllerState.shoulders.RB = true;
});

function releaseLB(){
    controllerState.shoulders.LB = false;
}
function releaseRB(){
    controllerState.shoulders.RB = false;
}

shoulderButtons.LB.addEventListener("pointerup", releaseLB);
shoulderButtons.RB.addEventListener("pointerup", releaseRB);

shoulderButtons.LB.addEventListener("pointercancel", releaseLB);
shoulderButtons.RB.addEventListener("pointercancel", releaseRB);

shoulderButtons.LT.addEventListener("pointerdown", (event) => {
    shoulderButtons.LT.setPointerCapture(event.pointerId);
    triggerStates.LT.isPressed = true;
    triggerStates.LT.pointerId = event.pointerId;
    triggerStates.LT.startTime = performance.now();
});

shoulderButtons.RT.addEventListener("pointerdown", (event) =>{
    shoulderButtons.RT.setPointerCapture(event.pointerId);
    triggerStates.RT.isPressed = true;
    triggerStates.RT.pointerId = event.pointerId;
    triggerStates.RT.startTime = performance.now();
})

function releaseTrigger(event, state){
    if(event.pointerId === state.pointerId){
        state.isPressed = false;
        state.pointerId = null;
        if(state === triggerStates.LT){
            controllerState.shoulders.LT = 0;
            shoulderButtons.lFillBar.style.width = "0%";
            shoulderButtons.LT.style.color = "#00f5ff";
        }
        else if(state === triggerStates.RT){
            controllerState.shoulders.RT = 0;
            shoulderButtons.rFillBar.style.width = "0%";
            shoulderButtons.RT.style.color = "#00f5ff";
        }
    }
}

shoulderButtons.LT.addEventListener("pointerup", event => releaseTrigger(event, triggerStates.LT));
shoulderButtons.RT.addEventListener("pointerup", event => releaseTrigger(event, triggerStates.RT));

shoulderButtons.LT.addEventListener("pointercancel", event => releaseTrigger(event, triggerStates.LT));
shoulderButtons.RT.addEventListener("pointercancel", event => releaseTrigger(event, triggerStates.RT));

function updateTrigger(state){
    let elapsedTime = performance.now() - state.startTime;
    let value = elapsedTime/500;
    value = Math.min(1, Math.max(0, value));

    if(state === triggerStates.LT){
        controllerState.shoulders.LT = value;
        shoulderButtons.LT.style.color = "#343149";
        shoulderButtons.lFillBar.style.width = `${value*100}%`;
    }
    else if(state === triggerStates.RT){
        controllerState.shoulders.RT = value;
        shoulderButtons.RT.style.color = "#343149";
        shoulderButtons.rFillBar.style.width = `${value*100}%`;
    }
}

function triggerLoop(){
    if(triggerStates.LT.isPressed){
        updateTrigger(triggerStates.LT);
    }
    if(triggerStates.RT.isPressed){
        updateTrigger(triggerStates.RT);
    }
    requestAnimationFrame(triggerLoop);
}
requestAnimationFrame(triggerLoop);

systemButtonsElements.view.addEventListener("pointerdown", (event) =>{
    systemButtonsElements.view.setPointerCapture(event.pointerId);
    controllerState.systemButtons.view = true;    
});
systemButtonsElements.view.addEventListener("pointerup", ()=>{
    controllerState.systemButtons.view = false;
});
systemButtonsElements.view.addEventListener("pointercancel", () =>{
    controllerState.systemButtons.view = false;
});

systemButtonsElements.menu.addEventListener("pointerdown", (event) =>{
    systemButtonsElements.menu.setPointerCapture(event.pointerId);
    controllerState.systemButtons.menu = true;
});
systemButtonsElements.menu.addEventListener("pointerup", () =>{
    controllerState.systemButtons.menu = false;
});
systemButtonsElements.menu.addEventListener("pointercancel", ()=>{
    controllerState.systemButtons.menu = false;
});

client.addEventListener("open", () =>{
    console.log("NEXORA controller connected");
})

function sendControllerState(){
    let controllerPacket = JSON.stringify(controllerState);
    if(WebSocket.OPEN === client.readyState){
        client.send(controllerPacket);
    }
}

setInterval(sendControllerState, 20);