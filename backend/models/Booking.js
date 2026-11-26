import mongoose from "mongoose"

const memberSchema = new mongoose.Schema({
    name: {type: String, required: true},
    enumber: {type: String, required: true, lowercase: true, trim: true, unique: true},
    mobile: {type: String, required: true, trim: true},
    paid: {type: Boolean, default: false},
    paidAt: {type: Date, default: null},
}, {_id: true})

const bookingSchema = new mongoose.Schema({
    floor: {type: String, required: true},
    room: {type: String, required: true, trim: true},
    memberCount: { type: Number, required: true, min: 1 },
    members: { type: [memberSchema], required: true },
    filledCount: {type: Number, required: true, min: 1}
}, { timestamps: true });

bookingSchema.pre('save', function (next) {
  this.filledCount = this.members.length;
//   next();
});

// For findOneAndUpdate with $push, pre('save') does NOT run.
// Use a pre('findOneAndUpdate') hook instead:
bookingSchema.pre('findOneAndUpdate', function (next) {
  const update = this.getUpdate();
  if (update.$push?.members) {
    this.setOptions({ runValidators: true });
    // filledCount can't be computed here (we don't know current length),
    // so the controller must set it explicitly — see Step 2.
  }
//   next();
});

export const Booking = mongoose.model('Booking', bookingSchema)
