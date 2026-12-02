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
exports.IndustriesWeServe = void 0;
const mongoose_1 = __importStar(require("mongoose"));
const industryValueSchema = new mongoose_1.Schema({
    title: { type: String, required: true, trim: true },
    subTitle: { type: String, required: true, trim: true },
    img: { type: String, required: true, trim: true },
}, { _id: false });
const industriesWeServeSchema = new mongoose_1.Schema({
    title: { type: String, required: true, trim: true },
    subtitle: { type: String, required: true, trim: true },
    shortdesc: { type: String, required: true, trim: true },
    titleDesc: { type: String, required: true, trim: true },
    industries: {
        type: [industryValueSchema],
        validate: {
            validator: (v) => v.length > 0,
            message: "At least one industry is required",
        },
    },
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
exports.IndustriesWeServe = mongoose_1.default.model("IndustriesWeServe", industriesWeServeSchema);
