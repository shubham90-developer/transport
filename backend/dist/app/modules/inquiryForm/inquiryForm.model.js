"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.InquiryForm = void 0;
const mongoose_1 = __importStar(require("mongoose"));
const str = { type: String, required: true, trim: true };
const optStr = { type: String, trim: true };
const inquiryFormSchema = new mongoose_1.Schema({
    services: {
        type: [{ type: mongoose_1.Schema.Types.ObjectId, ref: "Services" }],
        validate: {
            validator: (v) => v.length > 0,
            message: "Select at least one service",
        },
    },
    requirements: {
        type: String,
        enum: ["urgent", "not_urgent", "just_checking"],
        required: true,
    },
    qty: { type: Number, required: true, min: 1 },
    startDate: { type: Date, required: true },
    typeOfWorkforce: {
        type: String,
        enum: ["professional", "non-professional"],
        required: true,
    },
    gender: { type: String, enum: ["male", "female", "any"], required: true },
    budget: { type: Number, required: true, min: 0 },
    budgetType: { type: String, enum: ["monthly", "yearly"], required: true },
    fullName: str,
    email: Object.assign(Object.assign({}, str), { lowercase: true }),
    mobile: str,
    alternateMobile: optStr,
    companyName: str,
    companyWeb: optStr,
    companyEmail: Object.assign(Object.assign({}, optStr), { lowercase: true }),
    companyGST: Object.assign(Object.assign({}, optStr), { uppercase: true }),
    companyAddress: str,
    country: Object.assign(Object.assign({}, str), { default: "India" }),
    state: str,
    city: str,
    pincode: str,
    landmark: optStr,
    documents: { type: [String], default: [] },
    note: optStr,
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
exports.InquiryForm = mongoose_1.default.model("InquiryForm", inquiryFormSchema);
