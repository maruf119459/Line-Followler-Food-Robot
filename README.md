# Line-Following Food Delivery Robot

A web control page and server for a robot that carries food to restaurant tables. Staff choose a table, and the ESP32 robot follows the line to deliver the order.

This repository holds the **server and web page**. The ESP32 firmware is not included.

## Features

- Send the robot to one of four tables
- A five-second countdown, so an order can be cancelled before the robot moves
- Live status: offline, free, in delivery or line lost
- New orders are blocked while the robot is busy or offline
- The same status on every open screen

## Getting started

You need Node.js 18 or newer.

```bash
git clone https://github.com/maruf119459/Line-Followler-Food-Robot.git
cd Line-Followler-Food-Robot
npm install
npm start
```

Open `http://localhost:3000`. Set `PORT` to use another port.

## REST API

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/status` | Current robot status |
| POST | `/api/deliver` | Start a delivery, for example `{ "table": 2 }` |

## Socket.IO events

| Event | Direction | Meaning |
|---|---|---|
| `robot:hello` | Robot → server | The robot is connected |
| `robot:status` | Robot → server | Sends `state`, `table` and `msg` |
| `go` | Server → robot | Go to a table |
| `deliver` | Web page → server | Request a delivery |
| `state` | Server → web page | Latest status |

## Project structure

```text
public/index.html   Control page
server.js           Express and Socket.IO server
```

## Author

**Md. Mohiuddin Maruf** · [GitHub](https://github.com/maruf119459)
