import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import supabase from "./config/supabase.js";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
    res.send("AaradhyaFlow API is running!");
});

app.get("/test-db", async (req, res) => {
    const { data, error } = await supabase
        .from("bookings")
        .select("*");

    if (error) {
        return res.status(500).json({ error: error.message });
    }

    res.json({
        message: "Supabase connected successfully!",
        bookings: data
    });
});
// Add a new puja booking
app.post("/bookings", async (req, res) => {
    try {
        const {
            devotee_name,
            devotee_email,
            devotee_phone,
            puja_name,
            puja_date,
            amount
        } = req.body;

        const booking_id = "AF" + Date.now();

        const { data, error } = await supabase
            .from("bookings")
            .insert([
                {
                    booking_id,
                    devotee_name,
                    devotee_email,
                    devotee_phone,
                    puja_name,
                    puja_date,
                    amount
                }
            ])
            .select();

        if (error) {
            return res.status(400).json({ error: error.message });
        }

        res.status(201).json({
            message: "Booking created successfully!",
            booking: data[0]
        });

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Get all bookings
app.get("/bookings", async (req, res) => {
    try {
        const { data, error } = await supabase
            .from("bookings")
            .select("*")
            .order("created_at", { ascending: false });

        if (error) {
            return res.status(400).json({ error: error.message });
        }

        res.status(200).json({
            message: "Bookings fetched successfully!",
            bookings: data
        });

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.patch("/bookings/:id/status", async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        const allowedStatuses = [
            "Booking Confirmed",
            "Puja Started",
            "Puja Completed",
            "Video Available"
        ];
        const nextStatus = {
            "Booking Confirmed": "Puja Started",
            "Puja Started": "Puja Completed",
            "Puja Completed": "Video Available"
        };

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                error: "Invalid booking status"
            });
        }

        // Find the booking
        const { data: booking, error: fetchError } = await supabase
            .from("bookings")
            .select("*")
            .eq("id", id)
            .single();

        if (fetchError || !booking) {
            return res.status(404).json({
                error: "Booking not found"
            });
        }
        if (nextStatus[booking.status] !== status) {
            return res.status(400).json({
                error: `Invalid status transition. Next allowed status is ${
                    nextStatus[booking.status] || "No further status available"
                 }.`
             });
        }

        // Update booking status
        const { data: updatedBooking, error: updateError } = await supabase
            .from("bookings")
            .update({
                status: status,
                updated_at: new Date().toISOString()
            })
            .eq("id", id)
            .select()
            .single();

        if (updateError) {
            return res.status(400).json({
                error: updateError.message
            });
        }

        // Generate notification message
        const messages = {
            "Booking Confirmed": `Hello ${booking.devotee_name}, your booking for ${booking.puja_name} is confirmed. Booking ID: ${booking.booking_id}.`,
            "Puja Started": `Hello ${booking.devotee_name}, your ${booking.puja_name} has started. Booking ID: ${booking.booking_id}.`,
            "Puja Completed": `Hello ${booking.devotee_name}, your ${booking.puja_name} has been completed. Booking ID: ${booking.booking_id}.`,
            "Video Available": `Hello ${booking.devotee_name}, your ${booking.puja_name} video is now available. Booking ID: ${booking.booking_id}.`
        };

        const message = messages[status];

        // Save notification in database
        const { data: notification, error: notificationError } = await supabase
            .from("notifications")
            .insert([
                {
                    booking_id: id,
                    channel: "WhatsApp",
                    message: message,
                    notification_status: "Generated"
                }
            ])
            .select()
            .single();

        if (notificationError) {
            return res.status(500).json({
                error: notificationError.message
            });
        }

        res.json({
            message: "Booking status updated and notification generated!",
            booking: updatedBooking,
            notification: notification
        });

    } catch (err) {
        res.status(500).json({
            error: err.message
        });
    }
});

app.get("/notifications", async (req, res) => {
    try {
        const { data, error } = await supabase
            .from("notifications")
            .select(`
                *,
                bookings (
                    booking_id,
                    devotee_name,
                    puja_name
                )
            `)
            .order("created_at", { ascending: false });

        if (error) {
            return res.status(400).json({
                error: error.message
            });
        }

        res.status(200).json({
            message: "Notification history fetched successfully!",
            notifications: data
        });

    } catch (err) {
        res.status(500).json({
            error: err.message
        });
    }
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});