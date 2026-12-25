const {WebSocket} = require("ws");

const client = new WebSocket("ws://localhost:3000");

client.on("open", () =>{
    console.log("Connected to NEXORA successfully!");
    client.send("Hello from NEXORA Controller!!");
})
