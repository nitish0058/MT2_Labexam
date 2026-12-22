import express from "express";
import { MongoClient } from "mongodb";

const app = express();
app.use(express.json());

const PORT = 4501;

const url = "mongodb://127.0.0.1:27017";
const client = new MongoClient(url);

let roomsCollection;

async function startServer() {
    try {
        await client.connect();

        console.log("MongoDB Connected Successfully");

        const db = client.db("hotelDB");
        roomsCollection = db.collection("rooms");

        // Insert initial rooms if collection is empty
        const count = await roomsCollection.countDocuments();

        if (count === 0) {
            await roomsCollection.insertMany([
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
            ]);
        }

        // GET - Display all rooms
        app.get("/rooms", async (req, res) => {
            const rooms = await roomsCollection
                .find({})
                .toArray();

            res.status(200).json(rooms);
        });

        // GET - Search room by type
        app.get("/rooms/search", async (req, res) => {
            const type = req.query.type;

            const rooms = await roomsCollection
                .find({
                    type: {
                        $regex: type || "",
                        $options: "i"
                    }
                })
                .toArray();

            res.status(200).json(rooms);
        });

        // GET - Available rooms
        app.get("/rooms/available", async (req, res) => {
            const rooms = await roomsCollection
                .find({
                    roomsLeft: { $gt: 0 }
                })
                .toArray();

            res.status(200).json(rooms);
        });

        // POST - Add room
        app.post("/rooms", async (req, res) => {
            const newRoom = {
                id: Date.now(),
                name: req.body.name,
                type: req.body.type,
                view: req.body.view,
                pricePerNight: req.body.pricePerNight,
                roomsLeft: req.body.roomsLeft
            };

            const result = await roomsCollection.insertOne(newRoom);

            res.status(201).json({
                message: "Room added successfully",
                room: newRoom
            });
        });

        // PUT - Update room
        app.put("/rooms/:id", async (req, res) => {
            const id = Number(req.params.id);

            const result = await roomsCollection.updateOne(
                { id: id },
                {
                    $set: req.body
                }
            );

            if (result.matchedCount === 0) {
                return res.status(404).json({
                    message: "Room not found"
                });
            }

            res.status(200).json({
                message: "Room updated successfully"
            });
        });

        // DELETE - Delete room
        app.delete("/rooms/:id", async (req, res) => {
            const id = Number(req.params.id);

            const result = await roomsCollection.deleteOne({
                id: id
            });

            if (result.deletedCount === 0) {
                return res.status(404).json({
                    message: "Room not found"
                });
            }

            res.status(200).json({
                message: "Room deleted successfully"
            });
        });

        app.listen(PORT, () => {
            console.log(
                `MongoDB server running at http://localhost:${PORT}`
            );
        });

    } catch (error) {
        console.log("Error:", error);
    }
}

startServer();