"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Faq = void 0;
const mongoose_1 = require("mongoose");
const faqSchema = new mongoose_1.Schema({
    question: { type: String, required: true, trim: true },
    answer: { type: String, required: true, trim: true },
    isDeleted: { type: Boolean, default: false },
}, {
    timestamps: true,
    toJSON: {
        transform: (_doc, ret) => {
            const fmt = (d) => new Date(d).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" });
            ret.createdAt = fmt(ret.createdAt);
            ret.updatedAt = fmt(ret.updatedAt);
            return ret;
        },
    },
});
exports.Faq = (0, mongoose_1.model)("Faq", faqSchema);
