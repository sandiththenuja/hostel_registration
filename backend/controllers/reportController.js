import { Booking } from "../models/Booking.js";
import { enumbertoEmail } from "../lib/enumtoEmail.js";
import excelJS from 'exceljs'

// @route - GET/api/reports/registration
export const exportReport = async(req, res) => {
    try {
        const bookings = await Booking.find(
                {},
                { floor: 1, room: 1, memberCount: 1, filledCount: 1, members: 1, createdAt: 1 }
            )
            .sort({ createdAt: -1 })
            .lean();

        const withSpace = bookings.map((b) => ({
            ...b,
            spaceLeft: b.memberCount - b.filledCount,
        }));

        const workbook = new excelJS.Workbook()
        const worksheet = workbook.addWorksheet("Registration Report")
        // id, enum, name, email, mobile, fee, room, room members, free space
        worksheet.columns = [
            {header: "id", key: "id", width: 30},
            {header: "E number", key: "enumber", width: 20},
            {header: "Name", key: "name", width: 40},
            {header: "Email", key: "email", width: 25},
            {header: "Mobile number", key: "mobile", width: 20},
            {header: "Floor number", key: "floor", width: 20},
            {header: "Room number", key: "room", width: 10},
            {header: "Room capacity", key: "memberCount", width: 10},
            {header: "Free space", key: "spaceLeft", width: 10},
            {header: "Fees", key: "fees", width: 20},
            {header: "Created at", key: "created_at", width: 20},
        ]

        worksheet.getRow(1).fill = {
            type: "pattern",
            pattern: "solid",
            fgColor: { argb: "FFFFEB9C" },
        }

        withSpace.forEach((room) => {
            room.members.forEach((m) => {
                worksheet.addRow({
                    id: m._id,
                    enumber: m.enumber,
                    name: m.name,
                    email: enumbertoEmail(m.enumber),
                    mobile: m.mobile,
                    floor: room.floor,
                    room: room.room,
                    memberCount: room.memberCount,
                    spaceLeft: room.spaceLeft,
                    fees: "",
                    created_at: room.createdAt,
                });
            });
        });

        res.setHeader(
            "Content-Type",
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
        )
        res.setHeader(
            "Content-Disposition",
            'attachments; filename="hostel_registration.xlsx"'
        )

        return workbook.xlsx.write(res).then(() => {
            res.end()
        })
    } catch (error) {
        res.status(500).json({message: "Error exporting tasks", error: error.message})
    }
}


