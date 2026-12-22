import express from "express";

const app = express();

app.use(express.json());

const PORT = 4500;


let rooms = [
    {
        id: 1,
        name: "Cozy Standard",
        type: "Standard",
        view: "City View",
        pricePerNight: 2500,
        roomsLeft: 6
    },
    {
        id: 2,
        name: "Deluxe Room",
        type: "Deluxe",
        view: "Garden View",
        pricePerNight: 3500,
        roomsLeft: 4
    },
    {
        id: 3,
        name: "Luxury Suite",
        type: "Suite",
        view: "Sea View",
        pricePerNight: 5000,
        roomsLeft: 2
    }
];


app.get("/", (req, res) => {
    res.status(200).send(`
        <h1>Welcome to ABC Hotel</h1>
        <p>Hotel Room Booking Application</p>
    `);
});


app.get("/facilities", (req, res) => {
    res.status(200).send(`
        <h1>ABC Hotel</h1>
        <p>Check-in Time: 12:00 PM</p>
        <p>Check-out Time: 11:00 AM</p>
        <h3>Facilities</h3>
        <ul>
            <li>Free WiFi</li>
            <li>Swimming Pool</li>
            <li>Restaurant</li>
            <li>Parking</li>
            <li>Room Service</li>
        </ul>
    `);
});

app.get("/rooms", (req, res) => {
    res.status(200).json(rooms);
});


app.get("/rooms/available", (req, res) => {
    const availableRooms = rooms.filter(
        room => room.roomsLeft > 0
    );

    res.status(200).json(availableRooms);
});


app.get("/rooms/:id", (req, res) => {
    const id = Number(req.params.id);

    const room = rooms.find(
        room => room.id === id
    );

    if (!room) {
        return res.status(404).json({
            message: "Room not found"
        });
    }

    res.status(200).json(room);
});


app.post("/rooms", (req, res) => {
    const newRoom = {
        id: rooms.length
            ? Math.max(...rooms.map(r => r.id)) + 1
            : 1,
        name: req.body.name,
        type: req.body.type,
        view: req.body.view,
        pricePerNight: req.body.pricePerNight,
        roomsLeft: req.body.roomsLeft
    };

    rooms.push(newRoom);

    res.status(201).json({
        message: "Room added successfully",
        room: newRoom
    });
});

app.put("/rooms/:id", (req, res) => {
    const id = Number(req.params.id);

    const room = rooms.find(
        room => room.id === id
    );

    if (!room) {
        return res.status(404).json({
            message: "Room not found"
        });
    }

    room.name = req.body.name ?? room.name;
    room.type = req.body.type ?? room.type;
    room.view = req.body.view ?? room.view;
    room.pricePerNight =
        req.body.pricePerNight ?? room.pricePerNight;
    room.roomsLeft =
        req.body.roomsLeft ?? room.roomsLeft;

    res.status(200).json({
        message: "Room updated successfully",
        room: room
    });
});


app.delete("/rooms/:id", (req, res) => {
    const id = Number(req.params.id);

    const index = rooms.findIndex(
        room => room.id === id
    );

    if (index === -1) {
        return res.status(404).json({
            message: "Room not found"
        });
    }

    const deletedRoom = rooms.splice(index, 1);

    res.status(200).json({
        message: "Room deleted successfully",
        room: deletedRoom[0]
    });
});


app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});